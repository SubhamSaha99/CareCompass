package auth

import (
	"context"
	"errors"
	"net/http"

	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/response"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/bson"
)

type AuthServiceInterface interface {
	RegisterClinic(ctx context.Context, req ClinicRegisterDTO) (string, error)
	RegisterTourist(ctx context.Context, req TouristRegisterDTO) (string, error)
	Login(ctx context.Context, req LoginDTO, userType uint16, remoteAddr, userAgent string) (*LoginResponseDTO, error)
	Refresh(ctx context.Context, req RefreshTokenDTO) (*TokenPairDTO, error)
	Logout(ctx context.Context, sessionID string, userID bson.ObjectID) error
}

type AuthController struct {
	service AuthServiceInterface
}

// Constructor
func NewAuthController(service AuthServiceInterface) *AuthController {
	return &AuthController{service: service}
}

// RegisterClinic handles clinic owner registration.
func (h *AuthController) RegisterClinic(c *gin.Context) {
	var req ClinicRegisterDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "Clinic name, mobile, valid email, and password of at least 8 characters are required")
		return
	}
	h.register(c, func() (string, error) { return h.service.RegisterClinic(c.Request.Context(), req) })
}

// RegisterTourist handles tourist registration.
func (h *AuthController) RegisterTourist(c *gin.Context) {
	var req TouristRegisterDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "Full name, mobile, valid email, and password of at least 8 characters are required")
		return
	}
	h.register(c, func() (string, error) { return h.service.RegisterTourist(c.Request.Context(), req) })
}

func (h *AuthController) register(c *gin.Context, register func() (string, error)) {
	userID, err := register()
	if err != nil {
		if errors.Is(err, constant.ErrEmailAlreadyExists) {
			response.Failure(c, http.StatusConflict, "EMAIL_ALREADY_EXISTS", "An account with this email already exists")
			return
		}
		response.Failure(c, http.StatusInternalServerError, "REGISTRATION_FAILED", "Could not create the account")
		return
	}
	response.Success(c, http.StatusCreated, "Account created", gin.H{"user_id": userID})
}

// LoginClinic handles clinic owner login.
func (h *AuthController) LoginClinic(c *gin.Context) {
	h.login(c, constant.UserTypeClinic)
}

// LoginTourist handles tourist login.
func (h *AuthController) LoginTourist(c *gin.Context) {
	h.login(c, constant.UserTypeTourist)
}

func (h *AuthController) login(c *gin.Context, userType uint16) {
	var req LoginDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "A valid email and password are required")
		return
	}
	result, err := h.service.Login(c.Request.Context(), req, userType, c.ClientIP(), c.Request.UserAgent())
	if err != nil {
		if errors.Is(err, constant.ErrInvalidCredentials) {
			response.Failure(c, http.StatusUnauthorized, "INVALID_CREDENTIALS", "Invalid email or password")
			return
		}
		if errors.Is(err, constant.ErrLoginRateLimited) {
			response.Failure(c, http.StatusTooManyRequests, "LOGIN_RATE_LIMITED", "Too many login attempts. Try again in 15 minutes")
			return
		}
		response.Failure(c, http.StatusInternalServerError, "LOGIN_FAILED", "Could not log in")
		return
	}
	response.Success(c, http.StatusOK, "Login successful", result)
}

// Refersh token controller
func (h *AuthController) Refresh(c *gin.Context) {
	var req RefreshTokenDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "A valid refresh token is required")
		return
	}
	result, err := h.service.Refresh(c.Request.Context(), req)
	if err != nil {
		if errors.Is(err, constant.ErrInvalidSession) {
			response.Failure(c, http.StatusUnauthorized, "INVALID_SESSION", "The session is invalid or expired")
			return
		}
		response.Failure(c, http.StatusInternalServerError, "TOKEN_REFRESH_FAILED", "Could not refresh the session")
		return
	}
	response.Success(c, http.StatusOK, "Session refreshed", result)
}

// Logout controller
func (h *AuthController) Logout(c *gin.Context) {
	sessionValue, sessionExists := c.Get(middlewares.AuthenticatedSessionIDKey)
	sessionID, sessionOK := sessionValue.(string)
	userValue, userExists := c.Get(middlewares.AuthenticatedUserIDKey)
	userID, userOK := userValue.(bson.ObjectID)
	if !sessionExists || !sessionOK || !userExists || !userOK {
		response.Failure(c, http.StatusUnauthorized, "UNAUTHENTICATED", "Authentication is required")
		return
	}
	if err := h.service.Logout(c.Request.Context(), sessionID, userID); err != nil {
		response.Failure(c, http.StatusInternalServerError, "LOGOUT_FAILED", "Could not revoke the session")
		return
	}
	response.Success(c, http.StatusOK, "Logged out successfully", nil)
}
