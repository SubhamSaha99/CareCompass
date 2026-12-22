package auth

import (
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

type User struct {
	ID           bson.ObjectID `bson:"_id,omitempty" json:"id"`
	Email        string        `bson:"email" json:"email"`
	FullName     string        `bson:"full_name,omitempty" json:"full_name,omitempty"`
	Mobile       string        `bson:"mobile,omitempty" json:"mobile,omitempty"`
	PasswordHash string        `bson:"password_hash" json:"-"`
	Type         uint16        `bson:"type" json:"type"`
	Status       uint16        `bson:"status" json:"status"`
	CreatedAt    time.Time     `bson:"created_at" json:"created_at"`
	UpdatedAt    time.Time     `bson:"updated_at" json:"updated_at"`
}

type AuthSession struct {
	ID               bson.ObjectID `bson:"_id,omitempty" json:"-"`
	SessionID        string        `bson:"session_id" json:"-"`
	UserID           bson.ObjectID `bson:"user_id" json:"-"`
	RefreshTokenHash string        `bson:"refresh_token_hash" json:"-"`
	IPAddress        string        `bson:"ip_address" json:"-"`
	UserAgent        string        `bson:"user_agent" json:"-"`
	IsActive         bool          `bson:"is_active" json:"-"`
	LastActivity     time.Time     `bson:"last_activity" json:"-"`
	ExpiresAt        time.Time     `bson:"expires_at" json:"-"`
	CreatedAt        time.Time     `bson:"created_at" json:"-"`
	UpdatedAt        time.Time     `bson:"updated_at" json:"-"`
}
