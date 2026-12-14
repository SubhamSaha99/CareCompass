package doctor

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"sort"
	"strings"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"github.com/SubhamSaha99/CareCompass/internal/utils/helpers"
	"github.com/redis/go-redis/v9"
	"go.mongodb.org/mongo-driver/v2/bson"
)

const doctorListCacheTTL = 5 * time.Minute

// Doctor repo interface
type DoctorRepositoryInterface interface {
	Create(ctx context.Context, doctor *Doctor) (bson.ObjectID, error)
	ListByClinicID(ctx context.Context, clinicID bson.ObjectID, query DoctorListFilter) ([]Doctor, error)
	ListAll(ctx context.Context, query DoctorListFilter) ([]Doctor, error)
}

type CacheInterface interface {
	Get(ctx context.Context, key string) (string, error)
	Set(ctx context.Context, key, value string, ttl time.Duration) error
	Delete(ctx context.Context, key string) error
	Increment(ctx context.Context, key string) (int64, error)
}

// Clinic repo interface
type ClinicRepositoryInterface interface {
	FindByUserID(ctx context.Context, userID bson.ObjectID) (*clinic.Clinic, error)
}

type Service struct {
	doctors DoctorRepositoryInterface
	clinics ClinicRepositoryInterface
	cache   CacheInterface
}

// Constructor
func NewService(doctors DoctorRepositoryInterface, clinics ClinicRepositoryInterface, cache CacheInterface) *Service {
	return &Service{doctors: doctors, clinics: clinics, cache: cache}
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
	city := strings.TrimSpace(req.City)
	country := strings.TrimSpace(req.Country)
	qualifications := helpers.TrimValues(req.Qualifications)
	specialties := helpers.TrimValues(req.Specialties)
	languages := helpers.TrimValues(req.Languages)
	if fullName == "" || city == "" || country == "" || len(qualifications) == 0 || len(specialties) == 0 || len(languages) == 0 {
		return nil, constant.ErrInvalidDetails
	}

	now := time.Now().UTC()
	doctor := &Doctor{
		ClinicID:        clinicProfile.ID,
		FullName:        fullName,
		City:            city,
		Country:         country,
		State:           req.State,
		Pincode:         req.Pincode,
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
	if s.cache != nil {
		if _, err := s.cache.Increment(ctx, doctorListCacheVersionKey(clinicProfile.ID)); err != nil {
			slog.Warn("Doctor list cache invalidation failed", "clinic_id", clinicProfile.ID.Hex(), "error", err)
		}
		if _, err := s.cache.Increment(ctx, publicDoctorListCacheVersionKey()); err != nil {
			slog.Warn("Public doctor list cache invalidation failed", "error", err)
		}
	}
	return doctor, nil
}

func (s *Service) ListByClinicID(
	ctx context.Context,
	clinicID bson.ObjectID,
	query ListDoctorsQuery,
) (*DoctorListResponseDTO, error) {
	return s.listDoctors(ctx, &clinicID, query)
}

func (s *Service) ListForTourists(
	ctx context.Context,
	query ListDoctorsQuery,
) (*DoctorListResponseDTO, error) {
	return s.listDoctors(ctx, nil, query)
}

func (s *Service) listDoctors(
	ctx context.Context,
	clinicID *bson.ObjectID,
	query ListDoctorsQuery,
) (*DoctorListResponseDTO, error) {
	if query.Limit == 0 {
		query.Limit = 20
	}
	query.Search = strings.TrimSpace(query.Search)
	query.Specialties = helpers.TrimValues(query.Specialties)
	sort.Strings(query.Specialties)

	filter := DoctorListFilter{
		LastIndex:   int64(query.LastIndex),
		Limit:       int64(query.Limit) + 1,
		Specialties: query.Specialties,
		State:       query.State,
		Pincode:     query.Pincode,
		Search:      query.Search,
	}

	cacheEnabled := s.cache != nil
	cacheVersion := "0"
	if cacheEnabled {
		versionKey := publicDoctorListCacheVersionKey()
		if clinicID != nil {
			versionKey = doctorListCacheVersionKey(*clinicID)
		}
		version, err := s.cache.Get(ctx, versionKey)
		if err == nil {
			cacheVersion = version
		} else if !errors.Is(err, redis.Nil) {
			slog.Warn("Doctor list cache version read failed", "error", err)
			cacheEnabled = false
		}
	}
	scope := "public"
	if clinicID != nil {
		scope = "clinic:" + clinicID.Hex()
	}
	cacheKey := doctorListCacheKey(scope, query, cacheVersion)
	if cacheEnabled {
		cached, err := s.cache.Get(ctx, cacheKey)
		if err == nil {
			var page DoctorListResponseDTO
			if err := json.Unmarshal([]byte(cached), &page); err == nil {
				return &page, nil
			}
			slog.Warn("Invalid doctor list cache value", "scope", scope, "error", err)
			if err := s.cache.Delete(ctx, cacheKey); err != nil {
				slog.Warn("Could not delete invalid doctor list cache", "scope", scope, "error", err)
			}
		} else if !errors.Is(err, redis.Nil) {
			slog.Warn("Doctor list cache read failed", "scope", scope, "error", err)
		}
	}

	var doctors []Doctor
	var err error
	if clinicID == nil {
		doctors, err = s.doctors.ListAll(ctx, filter)
	} else {
		doctors, err = s.doctors.ListByClinicID(ctx, *clinicID, filter)
	}
	if err != nil {
		return nil, err
	}
	hasMore := len(doctors) > query.Limit
	if hasMore {
		doctors = doctors[:query.Limit]
	}
	page := &DoctorListResponseDTO{
		Doctors:       doctors,
		LastIndex:     query.LastIndex,
		NextLastIndex: query.LastIndex + len(doctors),
		HasMore:       hasMore,
	}
	if cacheEnabled {
		if encoded, err := json.Marshal(page); err != nil {
			slog.Warn("Could not encode doctor list for cache", "scope", scope, "error", err)
		} else if err := s.cache.Set(ctx, cacheKey, string(encoded), doctorListCacheTTL); err != nil {
			slog.Warn("Doctor list cache write failed", "scope", scope, "error", err)
		}
	}
	return page, nil
}

func doctorListCacheVersionKey(clinicID bson.ObjectID) string {
	return "doctors:clinic:" + clinicID.Hex() + ":version"
}

func publicDoctorListCacheVersionKey() string {
	return "doctors:public:version"
}

func doctorListCacheKey(scope string, query ListDoctorsQuery, version string) string {
	keyData, _ := json.Marshal(struct {
		Version     string   `json:"version"`
		LastIndex   int      `json:"last_index"`
		Limit       int      `json:"limit"`
		Specialties []string `json:"specialties"`
		State       *uint16  `json:"state,omitempty"`
		Pincode     *uint32  `json:"pincode,omitempty"`
		Search      string   `json:"search"`
	}{version, query.LastIndex, query.Limit, query.Specialties, query.State, query.Pincode, query.Search})
	keyHash := sha256.Sum256(keyData)
	return fmt.Sprintf("doctors:%s:list:%x", scope, keyHash)
}
