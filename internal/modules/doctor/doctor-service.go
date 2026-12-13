package doctor

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/helpers"
	"go.mongodb.org/mongo-driver/v2/bson"
)

// Doctor repo interface
type DoctorRepositoryInterface interface {
	Create(ctx context.Context, doctor *Doctor) (bson.ObjectID, error)
}

// Clinic repo interface
type ClinicRepositoryInterface interface {
	FindByUserID(ctx context.Context, userID bson.ObjectID) (*clinic.Clinic, error)
}

type Service struct {
	doctors DoctorRepositoryInterface
	clinics ClinicRepositoryInterface
}

// Constructor
func NewService(doctors DoctorRepositoryInterface, clinics ClinicRepositoryInterface) *Service {
	return &Service{doctors: doctors, clinics: clinics}
}

// Add new doctor
func (s *Service) AddDoctor(
	ctx context.Context,
	ownerUserID bson.ObjectID,
	req AddDoctorDTO,
) (*Doctor, error) {
	clinicProfile, err := s.clinics.FindByUserID(ctx, ownerUserID)
	if err != nil {
		return nil, fmt.Errorf("find clinic for doctor: %w", err)
	}
	if req.ConsultationFee == nil {
		return nil, constant.ErrInvalidDetails
	}

	fullName := strings.TrimSpace(req.FullName)
	qualifications := helpers.TrimValues(req.Qualifications)
	specialties := helpers.TrimValues(req.Specialties)
	languages := helpers.TrimValues(req.Languages)
	if fullName == "" || len(qualifications) == 0 || len(specialties) == 0 || len(languages) == 0 {
		return nil, constant.ErrInvalidDetails
	}

	now := time.Now().UTC()
	doctor := &Doctor{
		ClinicID:        clinicProfile.ID,
		FullName:        fullName,
		Qualifications:  qualifications,
		Specialties:     specialties,
		Languages:       languages,
		ConsultationFee: *req.ConsultationFee,
		IsActive:        true,
		CreatedAt:       now,
		UpdatedAt:       now,
	}

	doctorID, err := s.doctors.Create(ctx, doctor)
	if err != nil {
		return nil, fmt.Errorf("create doctor: %w", err)
	}
	doctor.ID = doctorID
	return doctor, nil
}
