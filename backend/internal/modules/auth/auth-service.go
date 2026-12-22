package auth

import (
	"context"
	"crypto/subtle"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"time"

	clinicmodule "github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	touristmodule "github.com/SubhamSaha99/CareCompass/internal/modules/tourist"
	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/helpers"
	"github.com/SubhamSaha99/CareCompass/internal/utils/token"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"golang.org/x/crypto/bcrypt"
)

// Auth repo interface
type AuthRepositoryInterface interface {
	CreateUser(ctx context.Context, user *User) (bson.ObjectID, error)
	FindByEmail(ctx context.Context, email string) (*User, error)
	DeleteUser(ctx context.Context, userID bson.ObjectID) error
	CreateSession(ctx context.Context, session *AuthSession) error
	FindActiveSession(ctx context.Context, sessionID string, userID bson.ObjectID) (*AuthSession, error)
	IsSessionActive(ctx context.Context, sessionID string, userID bson.ObjectID) (bool, error)
	RotateRefreshToken(ctx context.Context, sessionID string, userID bson.ObjectID, currentHash, nextHash string) (bool, error)
	DeactivateSession(ctx context.Context, sessionID string, userID bson.ObjectID) error
}

// Clinic repo interface
type ClinicRepositoryInterface interface {
	CreateClinic(ctx context.Context, clinic *clinicmodule.Clinic) (bson.ObjectID, error)
}

// Auth cache interface, used for login attempt limits.
type AuthCache interface {
	Increment(ctx context.Context, key string) (int64, error)
	Expire(ctx context.Context, key string, ttl time.Duration) error
	Delete(ctx context.Context, key string) error
}

type TouristRepositoryInterface interface {
	CreateTourist(ctx context.Context, profile *touristmodule.Tourist) (bson.ObjectID, error)
}

type AuthService struct {
	repository        AuthRepositoryInterface
	clinicRepository  ClinicRepositoryInterface
	touristRepository TouristRepositoryInterface
	jwtSecret         []byte
	tokeExpiry        time.Duration
	cache             AuthCache
}

// Constructor
func NewAuthService(
	repository AuthRepositoryInterface,
	clinicRepository ClinicRepositoryInterface,
	touristRepository TouristRepositoryInterface,
	jwtSecret string,
	tokenExpiry time.Duration,
	cacheService AuthCache,
) *AuthService {
	return &AuthService{
		repository:        repository,
		clinicRepository:  clinicRepository,
		touristRepository: touristRepository,
		jwtSecret:         []byte(jwtSecret),
		tokeExpiry:        tokenExpiry,
		cache:             cacheService,
	}
}

// RegisterClinic creates a clinic owner account and its clinic profile.
func (s *AuthService) RegisterClinic(ctx context.Context, req ClinicRegisterDTO) (string, error) {
	email := strings.TrimSpace(req.Email)
	userID, now, err := s.createUser(ctx, email, strings.TrimSpace(req.Mobile), "", req.Password, constant.UserTypeClinic)
	if err != nil {
		return "", fmt.Errorf("RegisterClinic: %w", err)
	}

	clinicRecord := &clinicmodule.Clinic{
		UserId:             userID,
		ClinicName:         strings.TrimSpace(req.ClinicName),
		ContactNumber:      strings.TrimSpace(req.Mobile),
		ContactEmail:       email,
		VerificationStatus: 1,
		CreatedAt:          now,
		UpdatedAt:          now,
	}
	if _, err := s.clinicRepository.CreateClinic(ctx, clinicRecord); err != nil {
		if rollbackErr := s.repository.DeleteUser(ctx, userID); rollbackErr != nil {
			return "", fmt.Errorf("RegisterClinic: create clinic: %w (delete incomplete user: %v)", err, rollbackErr)
		}
		return "", fmt.Errorf("RegisterClinic: create clinic: %w", err)
	}
	return userID.Hex(), nil
}

// RegisterTourist creates a tourist account without creating a clinic profile.
func (s *AuthService) RegisterTourist(ctx context.Context, req TouristRegisterDTO) (string, error) {
	email := strings.TrimSpace(req.Email)
	mobile := strings.TrimSpace(req.Mobile)
	fullName := strings.TrimSpace(req.FullName)
	userID, _, err := s.createUser(ctx, email, mobile, fullName, req.Password, constant.UserTypeTourist)
	if err != nil {
		return "", fmt.Errorf("RegisterTourist: %w", err)
	}
	now := time.Now().UTC()
	profile := &touristmodule.Tourist{UserID: userID, FullName: fullName, Phone: mobile, Email: email, CreatedAt: now, UpdatedAt: now}
	if _, err := s.touristRepository.CreateTourist(ctx, profile); err != nil {
		if rollbackErr := s.repository.DeleteUser(ctx, userID); rollbackErr != nil {
			return "", fmt.Errorf("RegisterTourist: create tourist profile: %w (delete incomplete user: %v)", err, rollbackErr)
		}
		return "", fmt.Errorf("RegisterTourist: create tourist profile: %w", err)
	}
	return userID.Hex(), nil
}

func (s *AuthService) createUser(ctx context.Context, email, mobile, fullName, password string, userType uint16) (bson.ObjectID, time.Time, error) {
	existingUser, err := s.repository.FindByEmail(ctx, email)
	if err == nil && existingUser != nil {
		return bson.NilObjectID, time.Time{}, constant.ErrEmailAlreadyExists
	} else if err != nil && !errors.Is(err, mongo.ErrNoDocuments) {
		return bson.NilObjectID, time.Time{}, err
	}

	passwordHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return bson.NilObjectID, time.Time{}, fmt.Errorf("hash password: %w", err)
	}
	now := time.Now().UTC()
	user := &User{
		Email: email, Mobile: mobile, FullName: fullName,
		PasswordHash: string(passwordHash), Type: userType, Status: 1,
		CreatedAt: now, UpdatedAt: now,
	}
	userID, err := s.repository.CreateUser(ctx, user)
	if err != nil {
		if mongo.IsDuplicateKeyError(err) {
			return bson.NilObjectID, time.Time{}, constant.ErrEmailAlreadyExists
		}
		return bson.NilObjectID, time.Time{}, err
	}
	return userID, now, nil
}

// User login service
func (s *AuthService) Login(
	ctx context.Context,
	req LoginDTO,
	userType uint16,
	remoteAddr string,
	userAgent string,
) (*LoginResponseDTO, error) {
	email := strings.TrimSpace(req.Email)
	rateLimitKey := helpers.GenerateRateLimitKey(email, remoteAddr, "auth:login:attempts:")
	attempts, err := s.cache.Increment(ctx, rateLimitKey)
	if err != nil {
		return nil, fmt.Errorf("Login: check rate limit: %w", err)
	}
	// TODO: Rate limit
	// If the user attempts to login more than the mentioned attempt then they will get blocked for a certain time.
	if attempts == 1 {
		if err := s.cache.Expire(ctx, rateLimitKey, constant.LoginBlockDuration); err != nil {
			_ = s.cache.Delete(ctx, rateLimitKey)
			return nil, fmt.Errorf("Login: set rate limit expiry: %w", err)
		}
	}

	if attempts > constant.LoginAttemptLimit {
		return nil, constant.ErrLoginRateLimited
	}

	// TODO: Finding email in the db.
	user, err := s.repository.FindByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, fmt.Errorf("Login: %w", constant.ErrInvalidCredentials)
		}
		return nil, fmt.Errorf("Login: %w", err)
	}

	if user.Status != 1 || user.Type != userType {
		return nil, fmt.Errorf("Login: %w", constant.ErrInvalidCredentials)
	}

	// TODO: Comparing user given password and stored password.
	if err := bcrypt.CompareHashAndPassword(
		[]byte(user.PasswordHash),
		[]byte(req.Password),
	); err != nil {
		return nil, fmt.Errorf("Login: %w", constant.ErrInvalidCredentials)
	}

	// TODO: Deleting login attempt counter.
	if err := s.cache.Delete(ctx, rateLimitKey); err != nil {
		slog.Warn("Could not clear login attempt counter", "error", err)
	}

	// TODO: Creating session and refresh token and storing in db.
	sessionID := bson.NewObjectID().Hex()
	accessToken, refreshToken, err := s.generateTokenPair(user.ID, sessionID)
	if err != nil {
		return nil, fmt.Errorf("Login: sign tokens: %w", err)
	}
	now := time.Now().UTC()
	session := &AuthSession{
		SessionID:        sessionID,
		UserID:           user.ID,
		RefreshTokenHash: token.HashToken(refreshToken),
		IPAddress:        remoteAddr,
		UserAgent:        userAgent,
		IsActive:         true,
		LastActivity:     now,
		ExpiresAt:        now.Add(constant.RefreshTokenExpiry),
		CreatedAt:        now,
		UpdatedAt:        now,
	}
	if err := s.repository.CreateSession(ctx, session); err != nil {
		return nil, fmt.Errorf("Login: create session: %w", err)
	}

	return &LoginResponseDTO{
		User: UserResponseDTO{
			ID:        user.ID.Hex(),
			Username:  user.FullName,
			Email:     user.Email,
			CreatedAt: user.CreatedAt,
		},
		Token:        accessToken,
		RefreshToken: refreshToken,
		TokenType:    "Bearer",
		ExpiresIn:    int64(s.tokeExpiry.Seconds()),
	}, nil
}

// Refresh token service.
func (s *AuthService) Refresh(ctx context.Context, req RefreshTokenDTO) (*TokenPairDTO, error) {
	// TODO: Parsing refersh token
	claims, err := token.ParseJWT(req.RefreshToken, token.DeriveSecret(s.jwtSecret, "refresh"))
	if err != nil || claims.Type != token.RefreshTokenType || claims.SessionID == "" {
		return nil, constant.ErrInvalidSession
	}

	userID, err := bson.ObjectIDFromHex(claims.Subject)
	if err != nil {
		return nil, constant.ErrInvalidSession
	}

	// TODO: Finding active session in the db.
	session, err := s.repository.FindActiveSession(ctx, claims.SessionID, userID)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, constant.ErrInvalidSession
		}
		return nil, fmt.Errorf("Refresh: load session: %w", err)
	}

	// TODO: Extrcting hash used to create refresh token
	currentHash := token.HashToken(req.RefreshToken)
	if subtle.ConstantTimeCompare([]byte(session.RefreshTokenHash), []byte(currentHash)) != 1 {
		return nil, constant.ErrInvalidSession
	}

	// TODO: Creating session and refresh token and updating in db.
	accessToken, refreshToken, err := s.generateTokenPair(userID, claims.SessionID)
	if err != nil {
		return nil, fmt.Errorf("Refresh: sign tokens: %w", err)
	}
	rotated, err := s.repository.RotateRefreshToken(ctx, claims.SessionID, userID, currentHash, token.HashToken(refreshToken))
	if err != nil {
		return nil, fmt.Errorf("Refresh: rotate session: %w", err)
	}
	if !rotated {
		return nil, constant.ErrInvalidSession
	}
	return &TokenPairDTO{
		Token:        accessToken,
		RefreshToken: refreshToken,
		TokenType:    "Bearer",
		ExpiresIn:    int64(s.tokeExpiry.Seconds()),
	}, nil
}

// Logout user service.
func (s *AuthService) Logout(ctx context.Context, sessionID string, userID bson.ObjectID) error {
	if sessionID == "" {
		return constant.ErrInvalidSession
	}
	if err := s.repository.DeactivateSession(ctx, sessionID, userID); err != nil {
		return fmt.Errorf("Logout: revoke session: %w", err)
	}
	return nil
}

// Generate refresh and session token service.
func (s *AuthService) generateTokenPair(userID bson.ObjectID, sessionID string) (string, string, error) {
	accessToken, err := token.GenerateJWT(userID, sessionID, token.AccessTokenType, s.tokeExpiry, token.DeriveSecret(s.jwtSecret, "access"))
	if err != nil {
		return "", "", err
	}
	refreshToken, err := token.GenerateJWT(userID, sessionID, token.RefreshTokenType, constant.RefreshTokenExpiry, token.DeriveSecret(s.jwtSecret, "refresh"))
	if err != nil {
		return "", "", err
	}
	return accessToken, refreshToken, nil
}
