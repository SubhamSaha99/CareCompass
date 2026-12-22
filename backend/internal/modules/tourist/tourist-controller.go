package tourist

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

type TouristServiceInterface interface {
	GetProfile(ctx context.Context, userID bson.ObjectID) (*Tourist, error)
	UpdateProfile(ctx context.Context, userID bson.ObjectID, req UpdateTouristDTO) (*Tourist, error)
}

type TouristController struct {
	service TouristServiceInterface
}

func NewTouristController(service TouristServiceInterface) *TouristController {
	return &TouristController{service: service}
}

func (h *TouristController) GetProfile(c *gin.Context) {
	userID, ok := authenticatedUserID(c)
	if !ok {
		response.Failure(c, http.StatusUnauthorized, "UNAUTHENTICATED", "Authentication is required")
		return
	}
	profile, err := h.service.GetProfile(c.Request.Context(), userID)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			response.Failure(c, http.StatusNotFound, "TOURIST_NOT_FOUND", "Tourist profile not found")
			return
		}
		response.Failure(c, http.StatusInternalServerError, "TOURIST_LOOKUP_FAILED", "Could not load tourist profile")
		return
	}
	response.Success(c, http.StatusOK, "Tourist profile loaded", profile)
}

func (h *TouristController) UpdateProfile(c *gin.Context) {
	userID, ok := authenticatedUserID(c)
	if !ok {
		response.Failure(c, http.StatusUnauthorized, "UNAUTHENTICATED", "Authentication is required")
		return
	}
	var req UpdateTouristDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "Tourist profile fields are invalid")
		return
	}
	profile, err := h.service.UpdateProfile(c.Request.Context(), userID, req)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			response.Failure(c, http.StatusNotFound, "TOURIST_NOT_FOUND", "Tourist profile not found")
			return
		}
		response.Failure(c, http.StatusBadRequest, "TOURIST_UPDATE_FAILED", err.Error())
		return
	}
	response.Success(c, http.StatusOK, "Tourist profile updated", profile)
}

func authenticatedUserID(c *gin.Context) (bson.ObjectID, bool) {
	value, exists := c.Get(middlewares.AuthenticatedUserIDKey)
	userID, ok := value.(bson.ObjectID)
	return userID, exists && ok
}
