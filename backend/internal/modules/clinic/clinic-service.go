package clinic

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/redis/go-redis/v9"
	"go.mongodb.org/mongo-driver/v2/bson"
)

const clinicProfileCacheTTL = 5 * time.Minute

// Clinic repo interface
type ClinicRepositoryInterface interface {
	FindByUserID(ctx context.Context, userId bson.ObjectID) (*Clinic, error)
	UpdateClinic(ctx context.Context, userId bson.ObjectID, updates bson.M) (*Clinic, error)
}

// Cache
type CacheInterface interface {
	Get(ctx context.Context, key string) (string, error)
	Set(ctx context.Context, key, value string, ttl time.Duration) error
	Delete(ctx context.Context, key string) error
}

type ClinicService struct {
	repository ClinicRepositoryInterface
	cache      CacheInterface
}

// Constructor
func NewClinicService(
	repository ClinicRepositoryInterface,
	cache CacheInterface,
) *ClinicService {
	return &ClinicService{
		repository: repository,
		cache:      cache,
	}
}

// Get clinic profile service.
func (s *ClinicService) GetProfile(
	ctx context.Context,
	userId bson.ObjectID,
) (*Clinic, error) {
	// Cache retreival.
	// if the data isn't in the cache it will set the value after db fetch.
	cacheKey := "clinic:profile:user:" + userId.Hex()
	if s.cache != nil {
		cached, err := s.cache.Get(ctx, cacheKey)
		if err == nil {
			var clinic Clinic
			if err := json.Unmarshal([]byte(cached), &clinic); err == nil {
				return &clinic, nil
			}
			slog.Warn("Invalid clinic profile cache value", "user_id", userId.Hex(), "error", err)
			if err := s.cache.Delete(ctx, cacheKey); err != nil {
				slog.Warn("Could not delete invalid clinic profile cache", "user_id", userId.Hex(), "error", err)
			}
		} else if !errors.Is(err, redis.Nil) {
			slog.Warn("Clinic profile cache read failed", "user_id", userId.Hex(), "error", err)
		}
	}

	// Fetching data from db
	clinic, err := s.repository.FindByUserID(ctx, userId)
	if err != nil {
		return nil, err
	}

	// Setting in cache.
	if s.cache != nil {
		if encoded, err := json.Marshal(clinic); err != nil {
			slog.Warn("Could not encode clinic profile for cache", "user_id", userId.Hex(), "error", err)
		} else if err := s.cache.Set(ctx, cacheKey, string(encoded), clinicProfileCacheTTL); err != nil {
			slog.Warn("Clinic profile cache write failed", "user_id", userId.Hex(), "error", err)
		}
	}
	return clinic, nil
}

// Update clinic profile interface
func (s *ClinicService) UpdateProfile(
	ctx context.Context,
	userId bson.ObjectID,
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
		updates["address"] = ClinicAddress{
			Street:     strings.TrimSpace(req.Address.Street),
			City:       strings.TrimSpace(req.Address.City),
			Country:    strings.TrimSpace(req.Address.Country),
			State:      req.Address.State,
			PostalCode: req.Address.PostalCode,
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
		return nil, constant.ErrNoClinicFieldsToUpdate
	}

	updates["updated_at"] = time.Now().UTC()
	updatedClinic, err := s.repository.UpdateClinic(ctx, userId, updates)
	if err != nil {
		return nil, fmt.Errorf("update clinic profile: %w", err)
	}

	// Delete old cached value.
	cacheKey := "clinic:profile:user:" + userId.Hex()
	if s.cache != nil {
		if err := s.cache.Delete(ctx, cacheKey); err != nil {
			slog.Warn("Clinic profile cache invalidation failed", "user_id", userId.Hex(), "error", err)
		}
	}
	return updatedClinic, nil
}
