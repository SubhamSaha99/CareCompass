package auth

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	clinicmodule "github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/token"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"golang.org/x/crypto/bcrypt"
)

type AuthRepositoryInterface interface {
	CreateUser(ctx context.Context, user *User) (bson.ObjectID, error)
	FindByEmail(ctx context.Context, email string) (*User, error)
	DeleteUser(ctx context.Context, userID bson.ObjectID) error
}

type ClinicRepositoryInterface interface {
	CreateClinic(ctx context.Context, clinic *clinicmodule.Clinic) (bson.ObjectID, error)
}

type AuthService struct {
	repository       AuthRepositoryInterface
	clinicRepository ClinicRepositoryInterface
	jwtSecret        []byte
	tokeExpiry       time.Duration
}

// Constructor
func NewAuthService(
	repository AuthRepositoryInterface,
	clinicRepository ClinicRepositoryInterface,
	jwtSecret string,
	tokenExpiry time.Duration,
) *AuthService {
	return &AuthService{
		repository:       repository,
		clinicRepository: clinicRepository,
		jwtSecret:        []byte(jwtSecret),
		tokeExpiry:       tokenExpiry,
	}
}

// Register new user.
func (s *AuthService) Register(
	ctx context.Context,
	req RegisterDTO,
) (string, error) {
	email := strings.TrimSpace(req.Email)

	// Check existing user.
	existingUser, err := s.repository.FindByEmail(ctx, email)
	if err == nil && existingUser != nil {
		return "", fmt.Errorf("Register: %w", constant.ErrEmailAlreadyExists)
	} else if err != nil && !errors.Is(err, mongo.ErrNoDocuments) {
		return "", fmt.Errorf("Register: %w", err)
	}

	// Hashing password
	passwordHash, err := bcrypt.GenerateFromPassword(
		[]byte(req.Password),
		bcrypt.DefaultCost,
	)
	if err != nil {
		return "", fmt.Errorf("Register: hash password: %w", err)
	}

	// Create new user
	now := time.Now().UTC()
	user := &User{
		Email:        email,
		PasswordHash: string(passwordHash),
		Type:         req.Type,
		Status:       1,
		CreatedAt:    now,
		UpdatedAt:    now,
	}

	userId, err := s.repository.CreateUser(ctx, user)
	if err != nil {
		if mongo.IsDuplicateKeyError(err) {
			return "", fmt.Errorf("Register: %w", constant.ErrEmailAlreadyExists)
		}
		return "", fmt.Errorf("Register: %w", err)
	}

	clinicRecord := &clinicmodule.Clinic{
		OwnerUserID:        userId,
		ClinicName:         strings.TrimSpace(req.ClinicName),
		ContactNumber:      strings.TrimSpace(req.Mobile),
		ContactEmail:       email,
		VerificationStatus: 1,
		CreatedAt:          now,
		UpdatedAt:          now,
	}
	if _, err := s.clinicRepository.CreateClinic(ctx, clinicRecord); err != nil {
		if rollbackErr := s.repository.DeleteUser(ctx, userId); rollbackErr != nil {
			return "", fmt.Errorf("Register: create clinic: %w (delete incomplete user: %v)", err, rollbackErr)
		}
		return "", fmt.Errorf("Register: create clinic: %w", err)
	}

	return userId.Hex(), nil
}

// User login.
func (s *AuthService) Login(
	ctx context.Context,
	req LoginDTO,
) (*LoginResponseDTO, error) {
	email := strings.TrimSpace(req.Email)

	user, err := s.repository.FindByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, fmt.Errorf("Login: %w", constant.ErrInvalidCredentials)
		}
		return nil, fmt.Errorf("Login: %w", err)
	}

	if err := bcrypt.CompareHashAndPassword(
		[]byte(user.PasswordHash),
		[]byte(req.Password),
	); err != nil {
		return nil, fmt.Errorf("Login: %w", constant.ErrInvalidCredentials)
	}

	// Generate jwt token.
	signedToken, err := token.GenerateJWT(user.ID, s.tokeExpiry, s.jwtSecret)
	if err != nil {
		return nil, fmt.Errorf("Login: sign JWT: %w", err)
	}

	return &LoginResponseDTO{
		User: UserResponseDTO{
			ID:        user.ID.Hex(),
			Email:     user.Email,
			CreatedAt: user.CreatedAt,
		},
		Token:     signedToken,
		TokenType: "Bearer",
	}, nil
}
