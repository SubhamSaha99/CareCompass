package clinic

import (
	"context"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

var ErrNoClinicFieldsToUpdate = errors.New("no clinic fields supplied for update")

type ClinicRepositoryInterface interface {
	FindByOwnerUserID(ctx context.Context, ownerUserID bson.ObjectID) (*Clinic, error)
	UpdateClinic(ctx context.Context, ownerUserID bson.ObjectID, updates bson.M) (*Clinic, error)
}

type ClinicService struct {
	repository ClinicRepositoryInterface
}

func NewClinicService(repository ClinicRepositoryInterface) *ClinicService {
	return &ClinicService{repository: repository}
}

func (s *ClinicService) GetProfile(ctx context.Context, ownerUserID bson.ObjectID) (*Clinic, error) {
	return s.repository.FindByOwnerUserID(ctx, ownerUserID)
}

func (s *ClinicService) UpdateProfile(
	ctx context.Context,
	ownerUserID bson.ObjectID,
	req UpdateClinicDTO,
) (*Clinic, error) {
	if err := req.Validate(); err != nil {
		return nil, fmt.Errorf("validate clinic update: %w", err)
	}

	updates := bson.M{}
	if req.ClinicName != nil {
		updates["name"] = strings.TrimSpace(*req.ClinicName)
	}
	if req.ContactNumber != nil {
		updates["contact_number"] = strings.TrimSpace(*req.ContactNumber)
	}
	if req.ContactEmail != nil {
		updates["contact_email"] = strings.TrimSpace(*req.ContactEmail)
	}
	if req.Address != nil {
		state, _ := strconv.ParseUint(strings.TrimSpace(req.Address.State), 10, 16)
		postalCode, _ := strconv.ParseUint(strings.TrimSpace(req.Address.PostalCode), 10, 16)
		updates["address"] = ClinicAddress{
			Street:     strings.TrimSpace(req.Address.Street),
			City:       strings.TrimSpace(req.Address.City),
			Country:    strings.TrimSpace(req.Address.Country),
			State:      uint16(state),
			PostalCode: uint16(postalCode),
		}
	}
	if req.Location != nil {
		if err := req.Location.Validate(); err != nil {
			return nil, fmt.Errorf("validate location: %w", err)
		}
		updates["location"] = &GeoJSONPoint{
			Type:        req.Location.Type,
			Coordinates: req.Location.Coordinates,
		}
	}
	if req.Services != nil {
		services := make([]string, 0, len(*req.Services))
		for _, service := range *req.Services {
			services = append(services, strings.TrimSpace(service))
		}
		updates["services"] = services
	}
	if len(updates) == 0 {
		return nil, ErrNoClinicFieldsToUpdate
	}

	updates["updated_at"] = time.Now().UTC()
	updatedClinic, err := s.repository.UpdateClinic(ctx, ownerUserID, updates)
	if err != nil {
		return nil, fmt.Errorf("update clinic profile: %w", err)
	}
	return updatedClinic, nil
}
