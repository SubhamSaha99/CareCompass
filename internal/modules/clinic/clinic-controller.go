package clinic

import (
	"context"
	"errors"
	"net/http"

	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/SubhamSaha99/CareCompass/internal/utils/response"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type ClinicServiceInterface interface {
	GetProfile(ctx context.Context, ownerUserID bson.ObjectID) (*Clinic, error)
	UpdateProfile(ctx context.Context, ownerUserID bson.ObjectID, req UpdateClinicDTO) (*Clinic, error)
}

type ClinicController struct {
	service ClinicServiceInterface
}

func NewClinicController(service ClinicServiceInterface) *ClinicController {
	return &ClinicController{service: service}
}

func (h *ClinicController) GetProfile(c *gin.Context) {
	ownerUserID, ok := authenticatedOwnerID(c)
	if !ok {
		return
	}

	clinic, err := h.service.GetProfile(c.Request.Context(), ownerUserID)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			response.Failure(c, http.StatusNotFound, "CLINIC_NOT_FOUND", "Clinic profile not found")
			return
		}
		response.Failure(c, http.StatusInternalServerError, "CLINIC_LOOKUP_FAILED", "Could not load clinic profile")
		return
	}
	response.Success(c, http.StatusOK, "Clinic profile loaded", clinic)
}

func (h *ClinicController) UpdateProfile(c *gin.Context) {
	ownerUserID, ok := authenticatedOwnerID(c)
	if !ok {
		return
	}

	var req UpdateClinicDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "Clinic profile fields are invalid")
		return
	}
	if err := req.Validate(); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_PROFILE_DATA", err.Error())
		return
	}

	clinic, err := h.service.UpdateProfile(c.Request.Context(), ownerUserID, req)
	if err != nil {
		switch {
		case errors.Is(err, ErrNoClinicFieldsToUpdate):
			response.Failure(c, http.StatusBadRequest, "NO_FIELDS_TO_UPDATE", "Provide at least one clinic field to update")
		case errors.Is(err, mongo.ErrNoDocuments):
			response.Failure(c, http.StatusNotFound, "CLINIC_NOT_FOUND", "Clinic profile not found")
		default:
			response.Failure(c, http.StatusInternalServerError, "CLINIC_UPDATE_FAILED", "Could not update clinic profile")
		}
		return
	}
	response.Success(c, http.StatusOK, "Clinic profile updated", clinic)
}

func authenticatedOwnerID(c *gin.Context) (bson.ObjectID, bool) {
	value, exists := c.Get(middlewares.AuthenticatedUserIDKey)
	userID, ok := value.(string)
	if !exists || !ok {
		response.Failure(c, http.StatusUnauthorized, "UNAUTHENTICATED", "Authentication is required")
		return bson.ObjectID{}, false
	}

	ownerID, err := bson.ObjectIDFromHex(userID)
	if err != nil {
		response.Failure(c, http.StatusUnauthorized, "INVALID_TOKEN_SUBJECT", "Authentication token is invalid")
		return bson.ObjectID{}, false
	}
	return ownerID, true
}
