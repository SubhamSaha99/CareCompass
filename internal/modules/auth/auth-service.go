package auth

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/token"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"golang.org/x/crypto/bcrypt"
)

type AuthRepositoryInterface interface {
	CreateUser(ctx context.Context, user *User) (bson.ObjectID, error)
	FindByEmail(ctx context.Context, email string) (*User, error)
}

type AuthService struct {
	repository AuthRepositoryInterface
	jwtSecret  []byte
	tokeExpiry time.Duration
}

// Constructor
func NewAuthService(
	repository AuthRepositoryInterface,
	jwtSecret string,
	tokenExpiry time.Duration,
) *AuthService {
	return &AuthService{
		repository: repository,
		jwtSecret:  []byte(jwtSecret),
		tokeExpiry: tokenExpiry,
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
		Role:         "clinic_owner",
		Status:       "active",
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
