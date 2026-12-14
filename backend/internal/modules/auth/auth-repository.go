package auth

import (
	"context"
	"fmt"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type AuthRepository struct {
	collection *mongo.Collection
}

// Constructor
func NewAuthRepository(db *mongo.Database) *AuthRepository {
	return &AuthRepository{
		collection: db.Collection("users"),
	}
}

// Create new user.
func (r *AuthRepository) CreateUser(
	ctx context.Context,
	user *User,
) (bson.ObjectID, error) {
	result, err := r.collection.InsertOne(ctx, user)
	if err != nil {
		return bson.ObjectID{}, fmt.Errorf("Create user: %w", err)
	}

	id, ok := result.InsertedID.(bson.ObjectID)
	if !ok {
		return bson.ObjectID{}, fmt.Errorf("Create user: unexpected inserted ID type %T", result.InsertedID)
	}

	return id, nil
}

// Find user by email
func (r *AuthRepository) FindByEmail(
	ctx context.Context,
	email string,
) (*User, error) {
	var user User

	err := r.collection.FindOne(
		ctx,
		map[string]any{"email": email},
	).Decode(&user)

	if err != nil {
		return nil, fmt.Errorf("Find by email: %w", err)
	}

	return &user, nil
}

func (r *AuthRepository) DeleteUser(ctx context.Context, userID bson.ObjectID) error {
	if _, err := r.collection.DeleteOne(ctx, bson.D{{Key: "_id", Value: userID}}); err != nil {
		return fmt.Errorf("delete user: %w", err)
	}
	return nil
}
