package tourist

import (
	"context"
	"fmt"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

type TouristRepositoryInterface interface {
	CreateTourist(ctx context.Context, profile *Tourist) (bson.ObjectID, error)
	FindByUserID(ctx context.Context, userID bson.ObjectID) (*Tourist, error)
	UpdateTourist(ctx context.Context, userID bson.ObjectID, updates bson.M) (*Tourist, error)
}

type TouristService struct {
	repository TouristRepositoryInterface
}

func NewTouristService(repository TouristRepositoryInterface) *TouristService {
	return &TouristService{repository: repository}
}

func (s *TouristService) GetProfile(ctx context.Context, userID bson.ObjectID) (*Tourist, error) {
	return s.repository.FindByUserID(ctx, userID)
}

func (s *TouristService) UpdateProfile(ctx context.Context, userID bson.ObjectID, req UpdateTouristDTO) (*Tourist, error) {
	updates := bson.M{}
	if req.FullName != nil {
		updates["full_name"] = strings.TrimSpace(*req.FullName)
	}
	if req.Phone != nil {
		updates["phone"] = strings.TrimSpace(*req.Phone)
	}
	if req.Address != nil {
		updates["address"] = TouristAddress{
			Street:     strings.TrimSpace(req.Address.Street),
			City:       strings.TrimSpace(req.Address.City),
			State:      req.Address.State,
			Country:    strings.TrimSpace(req.Address.Country),
			PostalCode: req.Address.PostalCode,
		}
	}
	if len(updates) == 0 {
		return nil, fmt.Errorf("provide at least one tourist profile field to update")
	}
	updates["updated_at"] = time.Now().UTC()
	return s.repository.UpdateTourist(ctx, userID, updates)
}
