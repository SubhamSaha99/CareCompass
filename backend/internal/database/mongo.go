package database

import (
	"context"
	"fmt"
	"log/slog"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

// ConnectMongo creates a MongoDB client and verifies that the server is reachable.
func ConnectMongo(ctx context.Context, uri, databaseName string) (
	*mongo.Client,
	*mongo.Database,
	error,
) {
	client, err := mongo.Connect(options.Client().ApplyURI(uri))
	if err != nil {
		return nil, nil, fmt.Errorf("create MongoDB client: %w", err)
	}

	if err := client.Ping(ctx, nil); err != nil {
		_ = client.Disconnect(context.Background())
		return nil, nil, fmt.Errorf("ping MongoDB: %w", err)
	}

	slog.Info("MongoDB connected successfully")
	return client, client.Database(databaseName), nil
}

// EnsureIndexes creates indexes required by application collections at startup.
// MongoDB creates each collection when its indexes are first created.
func EnsureIndexes(ctx context.Context, db *mongo.Database) error {
	users := db.Collection("users")
	_, err := users.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{{Key: "email", Value: 1}},
		Options: options.Index().
			SetName("uniq_users_email").
			SetUnique(true),
	})
	if err != nil {
		return fmt.Errorf("create users email index: %w", err)
	}

	sessions := db.Collection("user_sessions")
	_, err = sessions.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{
			Keys: bson.D{{Key: "session_id", Value: 1}},
			Options: options.Index().
				SetName("uniq_user_sessions_session_id").
				SetUnique(true),
		},
		{
			Keys: bson.D{
				{Key: "user_id", Value: 1},
				{Key: "is_active", Value: 1},
			},
			Options: options.Index().SetName("idx_user_sessions_user_active"),
		},
		{
			Keys: bson.D{{Key: "expires_at", Value: 1}},
			Options: options.Index().
				SetName("ttl_user_sessions_expires_at").
				SetExpireAfterSeconds(0),
		},
	})
	if err != nil {
		return fmt.Errorf("create user session indexes: %w", err)
	}

	tourists := db.Collection("tourists")
	_, err = tourists.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys:    bson.D{{Key: "user_id", Value: 1}},
		Options: options.Index().SetName("uniq_tourists_user_id").SetUnique(true),
	})
	if err != nil {
		return fmt.Errorf("create tourist user index: %w", err)
	}

	clinics := db.Collection("clinics")
	_, err = clinics.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{
			Keys:    bson.D{{Key: "owner_user_id", Value: 1}},
			Options: options.Index().SetUnique(true),
		},
		{
			Keys: bson.D{{Key: "location", Value: "2dsphere"}},
		},
	})
	if err != nil {
		return fmt.Errorf("create clinic indexes: %w", err)
	}

	doctors := db.Collection("doctors")
	_, err = doctors.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{{Key: "clinic_id", Value: 1}},
	})
	if err != nil {
		return fmt.Errorf("create doctor clinic index: %w", err)
	}
	_, err = doctors.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{
			Keys: bson.D{
				{Key: "clinic_id", Value: 1},
				{Key: "is_active", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_clinic_active_id"),
		},
		{
			Keys: bson.D{
				{Key: "clinic_id", Value: 1},
				{Key: "is_active", Value: 1},
				{Key: "specialties", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_specialties"),
		},
		{
			Keys: bson.D{
				{Key: "clinic_id", Value: 1},
				{Key: "is_active", Value: 1},
				{Key: "state", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_state"),
		},
		{
			Keys: bson.D{
				{Key: "clinic_id", Value: 1},
				{Key: "is_active", Value: 1},
				{Key: "pincode", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_pincode"),
		},
		{
			Keys: bson.D{
				{Key: "clinic_id", Value: 1},
				{Key: "is_active", Value: 1},
				{Key: "full_name", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_name"),
		},
		{
			Keys: bson.D{
				{Key: "clinic_id", Value: 1},
				{Key: "is_active", Value: 1},
				{Key: "city", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_city"),
		},
		{
			Keys: bson.D{
				{Key: "is_active", Value: 1},
				{Key: "specialties", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_public_specialties"),
		},
		{
			Keys: bson.D{
				{Key: "is_active", Value: 1},
				{Key: "state", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_public_state"),
		},
		{
			Keys: bson.D{
				{Key: "is_active", Value: 1},
				{Key: "pincode", Value: 1},
				{Key: "_id", Value: 1},
			},
			Options: options.Index().SetName("idx_doctors_public_pincode"),
		},
	})
	if err != nil {
		return fmt.Errorf("create doctor filter indexes: %w", err)
	}
	return nil
}

// PingMongo verifies that the selected MongoDB database is reachable.
func PingMongo(ctx context.Context, db *mongo.Database) error {
	return db.RunCommand(ctx, bson.D{{Key: "ping", Value: 1}}).Err()
}

// DisconnectMongo closes a MongoDB client.
func DisconnectMongo(ctx context.Context, client *mongo.Client) {
	if err := client.Disconnect(ctx); err != nil {
		slog.Error("MongoDB disconnect failed", "error", err)
		return
	}
	slog.Info("MongoDB disconnected successfully")
}
