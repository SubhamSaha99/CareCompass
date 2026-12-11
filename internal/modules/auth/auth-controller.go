package auth

import (
	"context"
	"errors"
	"net/http"

	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/response"
	"github.com/gin-gonic/gin"
)

type AuthServiceInterface interface {
	Register(ctx context.Context, req RegisterDTO) (string, error)
	Login(ctx context.Context, req LoginDTO) (*LoginResponseDTO, error)
}

type AuthController struct {
	service AuthServiceInterface
}

// Constructor
func NewAuthController(service AuthServiceInterface) *AuthController {
	return &AuthController{service: service}
}

// Register user controller
func (h *AuthController) Register(c *gin.Context) {
	var req RegisterDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(
			c, 
			http.StatusBadRequest,
			"INVALID_REQUEST",
			"A valid email and password of at least 8 characters are required",
		)
		return
	}

	userID, err := h.service.Register(c.Request.Context(), req)
	if err != nil {
		if errors.Is(err, constant.ErrEmailAlreadyExists) {
			response.Failure(
				c,
				http.StatusConflict,
				"EMAIL_ALREADY_EXISTS",
				"An account with this email already exists",
			)
			return
		}
		response.Failure(
			c,
			http.StatusInternalServerError,
			"REGISTRATION_FAILED",
			"Could not create the account",
		)
		return
	}

	response.Success(c, http.StatusCreated, "Account created", gin.H{"user_id": userID})
}

// User login controller.
func (h *AuthController) Login(c *gin.Context) {
	var req LoginDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(
			c,
			http.StatusBadRequest,
			"INVALID_REQUEST",
			"A valid email and password are required",
		)
		return
	}

	result, err := h.service.Login(c.Request.Context(), req)
	if err != nil {
		if errors.Is(err, constant.ErrInvalidCredentials) {
			response.Failure(
				c,
				http.StatusUnauthorized,
				"INVALID_CREDENTIALS",
				"Invalid email or password",
			)
			return
		}
		response.Failure(
			c,
			http.StatusInternalServerError,
			"LOGIN_FAILED",
			"Could not log in",
		)
		return
	}

	response.Success(
		c,
		http.StatusOK,
		"Login successful",
		result,
	)
}
