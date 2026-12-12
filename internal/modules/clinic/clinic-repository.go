package clinic

import (
	"context"
	"fmt"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type ClinicRepository struct {
	collection *mongo.Collection
}

// Constructor
func NewClinicRepository(db *mongo.Database) *ClinicRepository {
	return &ClinicRepository{collection: db.Collection("clinics")}
}

// Create clinic.
func (r *ClinicRepository) CreateClinic(ctx context.Context, clinic *Clinic) (bson.ObjectID, error) {
	result, err := r.collection.InsertOne(ctx, clinic)
	if err != nil {
		return bson.ObjectID{}, fmt.Errorf("insert clinic: %w", err)
	}

	id, ok := result.InsertedID.(bson.ObjectID)
	if !ok {
		return bson.ObjectID{}, fmt.Errorf("insert clinic: unexpected inserted ID type %T", result.InsertedID)
	}
	return id, nil
}

// 
func (r *ClinicRepository) FindByUserID(ctx context.Context, userId bson.ObjectID) (*Clinic, error) {
	var clinic Clinic
	if err := r.collection.FindOne(
		ctx, 
		bson.D{{Key: "owner_user_id", Value: userId}},
	).Decode(&clinic); err != nil {
		return nil, fmt.Errorf("find clinic by owner user ID: %w", err)
	}
	return &clinic, nil
}

func (r *ClinicRepository) UpdateClinic(
	ctx context.Context,
	ownerUserID bson.ObjectID,
	updates bson.M,
) (*Clinic, error) {
	result, err := r.collection.UpdateOne(
		ctx,
		bson.D{{Key: "owner_user_id", Value: ownerUserID}},
		bson.D{{Key: "$set", Value: updates}},
	)
	if err != nil {
		return nil, fmt.Errorf("update clinic: %w", err)
	}
	if result.MatchedCount == 0 {
		return nil, mongo.ErrNoDocuments
	}
	return r.FindByUserID(ctx, ownerUserID)
}
