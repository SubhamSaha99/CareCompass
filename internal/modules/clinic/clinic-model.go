package clinic

import (
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

type ClinicAddress struct {
	Street     string `bson:"street" json:"street"`
	City       string `bson:"city" json:"city"`
	Country    string `bson:"country" json:"country"`
	State      uint16 `bson:"state" json:"state"`
	PostalCode uint16 `bson:"postal_code" json:"postal_code"`
}

// GeoJSONPoint stores coordinates in GeoJSON order: [longitude, latitude].
type GeoJSONPoint struct {
	Type        string    `bson:"type" json:"type"`
	Coordinates []float64 `bson:"coordinates" json:"coordinates"`
}

type Clinic struct {
	ID                 bson.ObjectID `bson:"_id,omitempty" json:"id"`
	OwnerUserID        bson.ObjectID `bson:"owner_user_id" json:"-"`
	ClinicName         string        `bson:"name" json:"name"`
	ContactNumber      string        `bson:"contact_number" json:"contact_number"`
	ContactEmail       string        `bson:"contact_email,omitempty" json:"contact_email,omitempty"`
	Address            ClinicAddress `bson:"address" json:"address"`
	Location           *GeoJSONPoint `bson:"location,omitempty" json:"location,omitempty"`
	Services           []string      `bson:"services,omitempty" json:"services,omitempty"`
	VerificationStatus uint16        `bson:"verification_status" json:"verification_status"`
	CreatedAt          time.Time     `bson:"created_at" json:"created_at"`
	UpdatedAt          time.Time     `bson:"updated_at" json:"updated_at"`
}
