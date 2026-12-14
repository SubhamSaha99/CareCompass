package clinic

import (
	"context"
	"errors"
	"net/http"

	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/response"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

// Service interface
type ClinicServiceInterface interface {
	GetProfile(ctx context.Context, userId bson.ObjectID) (*Clinic, error)
	UpdateProfile(ctx context.Context, userId bson.ObjectID, req UpdateClinicDTO) (*Clinic, error)
}

type ClinicController struct {
	service ClinicServiceInterface
}

// Constructor
func NewClinicController(service ClinicServiceInterface) *ClinicController {
	return &ClinicController{service: service}
}

// Get Clinic profile controller
func (h *ClinicController) GetProfile(c *gin.Context) {
	value, exists := c.Get(middlewares.AuthenticatedUserIDKey)
	userId, ok := value.(bson.ObjectID)
	if !exists || !ok {
		response.Failure(
			c,
			http.StatusUnauthorized,
			"UNAUTHENTICATED",
			"Authentication is required",
		)
		return
	}

	clinic, err := h.service.GetProfile(c.Request.Context(), userId)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			response.Failure(
				c,
				http.StatusNotFound,
				"CLINIC_NOT_FOUND",
				"Clinic profile not found",
			)
			return
		}
		response.Failure(
			c,
			http.StatusInternalServerError,
			"CLINIC_LOOKUP_FAILED",
			"Could not load clinic profile",
		)
		return
	}
	response.Success(
		c,
		http.StatusOK,
		"Clinic profile loaded",
		clinic,
	)
}

// Update clinic profile controller.
func (h *ClinicController) UpdateProfile(c *gin.Context) {
	value, exists := c.Get(middlewares.AuthenticatedUserIDKey)
	userId, ok := value.(bson.ObjectID)
	if !exists || !ok {
		response.Failure(
			c,
			http.StatusUnauthorized,
			"UNAUTHENTICATED",
			"Authentication is required",
		)
		return
	}

	var req UpdateClinicDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(
			c,
			http.StatusBadRequest,
			"INVALID_REQUEST",
			"Clinic profile fields are invalid",
		)
		return
	}
	if err := req.Validate(); err != nil {
		response.Failure(
			c,
			http.StatusBadRequest,
			"INVALID_PROFILE_DATA",
			err.Error(),
		)
		return
	}

	clinic, err := h.service.UpdateProfile(c.Request.Context(), userId, req)
	if err != nil {
		switch {
		case errors.Is(err, constant.ErrNoClinicFieldsToUpdate):
			response.Failure(
				c,
				http.StatusBadRequest,
				"NO_FIELDS_TO_UPDATE",
				"Provide at least one clinic field to update",
			)
		case errors.Is(err, mongo.ErrNoDocuments):
			response.Failure(
				c,
				http.StatusNotFound,
				"CLINIC_NOT_FOUND",
				"Clinic profile not found",
			)
		default:
			response.Failure(
				c,
				http.StatusInternalServerError,
				"CLINIC_UPDATE_FAILED",
				"Could not update clinic profile",
			)
		}
		return
	}
	response.Success(
		c,
		http.StatusOK,
		"Clinic profile updated",
		clinic,
	)
}
