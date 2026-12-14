package doctor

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

// Doctor service interface
type DoctorServiceInterface interface {
	AddDoctor(ctx context.Context, ownerUserID bson.ObjectID, req AddDoctorDTO) (*Doctor, error)
	ListByClinicID(ctx context.Context, clinicID bson.ObjectID, query ListDoctorsQuery) (*DoctorListResponseDTO, error)
	ListForTourists(ctx context.Context, query ListDoctorsQuery) (*DoctorListResponseDTO, error)
}

type Controller struct {
	service DoctorServiceInterface
}

// Constructor
func NewController(service DoctorServiceInterface) *Controller {
	return &Controller{service: service}
}

// Add doctor controller.
func (h *Controller) AddDoctor(c *gin.Context) {
	value, exists := c.Get(middlewares.AuthenticatedUserIDKey)
	ownerUserID, ok := value.(bson.ObjectID)
	if !exists || !ok {
		response.Failure(
			c,
			http.StatusUnauthorized,
			"UNAUTHENTICATED",
			"Authentication is required",
		)
		return
	}

	var req AddDoctorDTO
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Failure(
			c,
			http.StatusBadRequest,
			"INVALID_REQUEST",
			"Doctor details are invalid",
		)
		return
	}

	doctor, err := h.service.AddDoctor(c.Request.Context(), ownerUserID, req)
	if err != nil {
		switch {
		case errors.Is(err, constant.ErrInvalidDetails):
			response.Failure(
				c,
				http.StatusBadRequest,
				"INVALID_DOCTOR_DETAILS",
				"Doctor details are invalid",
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
				"DOCTOR_CREATE_FAILED",
				"Could not add doctor",
			)
		}
		return
	}
	response.Success(
		c,
		http.StatusCreated,
		"Doctor added to clinic",
		doctor,
	)
}

// Get Doctor list by clinic id controller.
func (h *Controller) DoctorListByClinicID(c *gin.Context) {
	clinicID, err := bson.ObjectIDFromHex(c.Param("clinicID"))
	if err != nil {
		response.Failure(
			c,
			http.StatusBadRequest,
			"INVALID_CLINIC_ID",
			"Clinic ID must be a valid ID",
		)
		return
	}

	var query ListDoctorsQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "Doctor list filters are invalid")
		return
	}

	doctors, err := h.service.ListByClinicID(c.Request.Context(), clinicID, query)
	if err != nil {
		response.Failure(
			c,
			http.StatusInternalServerError,
			"DOCTOR_LIST_FAILED",
			"Could not load clinic doctors",
		)
		return
	}
	response.Success(
		c,
		http.StatusOK,
		"Clinic doctors loaded",
		doctors,
	)
}

// Search doctors across clinics for tourists.
func (h *Controller) SearchDoctors(c *gin.Context) {
	var query ListDoctorsQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		response.Failure(c, http.StatusBadRequest, "INVALID_REQUEST", "Doctor search filters are invalid")
		return
	}

	doctors, err := h.service.ListForTourists(c.Request.Context(), query)
	if err != nil {
		response.Failure(
			c,
			http.StatusInternalServerError,
			"DOCTOR_SEARCH_FAILED",
			"Could not search doctors",
		)
		return
	}
	response.Success(c, http.StatusOK, "Doctors found", doctors)
}
