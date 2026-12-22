package tourist

import (
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

type TouristAddress struct {
	Street     string `bson:"street" json:"street"`
	City       string `bson:"city" json:"city"`
	State      uint16 `bson:"state" json:"state"`
	Country    string `bson:"country" json:"country"`
	PostalCode uint32 `bson:"postal_code" json:"postal_code"`
}

type Tourist struct {
	ID        bson.ObjectID  `bson:"_id,omitempty" json:"id"`
	UserID    bson.ObjectID  `bson:"user_id" json:"user_id"`
	FullName  string         `bson:"full_name" json:"full_name"`
	Phone     string         `bson:"phone" json:"phone"`
	Email     string         `bson:"email" json:"email"`
	Address   TouristAddress `bson:"address" json:"address"`
	CreatedAt time.Time      `bson:"created_at" json:"created_at"`
	UpdatedAt time.Time      `bson:"updated_at" json:"updated_at"`
}
