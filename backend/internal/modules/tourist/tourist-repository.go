package tourist

import (
	"context"
	"fmt"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type TouristRepository struct {
	collection *mongo.Collection
}

func NewTouristRepository(db *mongo.Database) *TouristRepository {
	return &TouristRepository{collection: db.Collection("tourists")}
}

func (r *TouristRepository) CreateTourist(ctx context.Context, profile *Tourist) (bson.ObjectID, error) {
	result, err := r.collection.InsertOne(ctx, profile)
	if err != nil {
		return bson.NilObjectID, fmt.Errorf("insert tourist: %w", err)
	}
	id, ok := result.InsertedID.(bson.ObjectID)
	if !ok {
		return bson.NilObjectID, fmt.Errorf("insert tourist: unexpected inserted ID type %T", result.InsertedID)
	}
	return id, nil
}

func (r *TouristRepository) FindByUserID(ctx context.Context, userID bson.ObjectID) (*Tourist, error) {
	var profile Tourist
	if err := r.collection.FindOne(ctx, bson.D{{Key: "user_id", Value: userID}}).Decode(&profile); err != nil {
		return nil, fmt.Errorf("find tourist by user ID: %w", err)
	}
	return &profile, nil
}

func (r *TouristRepository) UpdateTourist(ctx context.Context, userID bson.ObjectID, updates bson.M) (*Tourist, error) {
	result, err := r.collection.UpdateOne(
		ctx,
		bson.D{{Key: "user_id", Value: userID}},
		bson.D{{Key: "$set", Value: updates}},
	)
	if err != nil {
		return nil, fmt.Errorf("update tourist: %w", err)
	}
	if result.MatchedCount == 0 {
		return nil, mongo.ErrNoDocuments
	}
	return r.FindByUserID(ctx, userID)
}
