package doctor

import (
	"context"
	"fmt"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type Repository struct {
	collection *mongo.Collection
}

// Constructor
func NewRepository(db *mongo.Database) *Repository {
	return &Repository{collection: db.Collection("doctors")}
}

// Create new doctor.
func (r *Repository) Create(ctx context.Context, doctor *Doctor) (bson.ObjectID, error) {
	result, err := r.collection.InsertOne(ctx, doctor)
	if err != nil {
		return bson.ObjectID{}, fmt.Errorf("insert doctor: %w", err)
	}

	id, ok := result.InsertedID.(bson.ObjectID)
	if !ok {
		return bson.ObjectID{}, fmt.Errorf("insert doctor: unexpected inserted ID type %T", result.InsertedID)
	}
	return id, nil
}
