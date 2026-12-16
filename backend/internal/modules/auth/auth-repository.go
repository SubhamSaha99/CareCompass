package auth

import (
	"context"
	"fmt"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/utils/constant"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

type AuthRepository struct {
	collection        *mongo.Collection
	sessionCollection *mongo.Collection
}

// Constructor
func NewAuthRepository(db *mongo.Database) *AuthRepository {
	return &AuthRepository{
		collection:        db.Collection("users"),
		sessionCollection: db.Collection("user_sessions"),
	}
}

func (r *AuthRepository) CreateSession(ctx context.Context, session *AuthSession) error {
	if _, err := r.sessionCollection.InsertOne(ctx, session); err != nil {
		return fmt.Errorf("create auth session: %w", err)
	}
	return nil
}

func (r *AuthRepository) FindActiveSession(ctx context.Context, sessionID string, userID bson.ObjectID) (*AuthSession, error) {
	var session AuthSession
	err := r.sessionCollection.FindOne(ctx, bson.D{
		{Key: "session_id", Value: sessionID},
		{Key: "user_id", Value: userID},
		{Key: "is_active", Value: true},
		{Key: "expires_at", Value: bson.D{{Key: "$gt", Value: time.Now().UTC()}}},
	}).Decode(&session)
	if err != nil {
		return nil, fmt.Errorf("find active auth session: %w", err)
	}
	return &session, nil
}

func (r *AuthRepository) IsSessionActive(ctx context.Context, sessionID string, userID bson.ObjectID) (bool, error) {
	count, err := r.sessionCollection.CountDocuments(ctx, bson.D{
		{Key: "session_id", Value: sessionID},
		{Key: "user_id", Value: userID},
		{Key: "is_active", Value: true},
		{Key: "expires_at", Value: bson.D{{Key: "$gt", Value: time.Now().UTC()}}},
	}, options.Count().SetLimit(1))
	if err != nil {
		return false, fmt.Errorf("validate auth session: %w", err)
	}
	return count > 0, nil
}

func (r *AuthRepository) RotateRefreshToken(ctx context.Context, sessionID string, userID bson.ObjectID, currentHash, nextHash string) (bool, error) {
	result, err := r.sessionCollection.UpdateOne(ctx, bson.D{
		{Key: "session_id", Value: sessionID},
		{Key: "user_id", Value: userID},
		{Key: "refresh_token_hash", Value: currentHash},
		{Key: "is_active", Value: true},
		{Key: "expires_at", Value: bson.D{{Key: "$gt", Value: time.Now().UTC()}}},
	}, bson.D{{Key: "$set", Value: bson.D{
		{Key: "refresh_token_hash", Value: nextHash},
		{Key: "last_activity", Value: time.Now().UTC()},
		{Key: "updated_at", Value: time.Now().UTC()},
	}}})
	if err != nil {
		return false, fmt.Errorf("rotate auth refresh token: %w", err)
	}
	return result.ModifiedCount == 1, nil
}

func (r *AuthRepository) DeactivateSession(ctx context.Context, sessionID string, userID bson.ObjectID) error {
	result, err := r.sessionCollection.UpdateOne(ctx, bson.D{
		{Key: "session_id", Value: sessionID},
		{Key: "user_id", Value: userID},
		{Key: "is_active", Value: true},
	}, bson.D{{Key: "$set", Value: bson.D{
		{Key: "is_active", Value: false},
		{Key: "refresh_token_hash", Value: ""},
		{Key: "updated_at", Value: time.Now().UTC()},
	}}})
	if err != nil {
		return fmt.Errorf("deactivate auth session: %w", err)
	}
	if result.ModifiedCount == 0 {
		return constant.ErrInvalidSession
	}
	return nil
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
