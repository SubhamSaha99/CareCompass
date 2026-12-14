package doctor

import (
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

type Doctor struct {
	ID              bson.ObjectID `bson:"_id,omitempty" json:"id"`
	ClinicID        bson.ObjectID `bson:"clinic_id" json:"clinic_id"`
	FullName        string        `bson:"full_name" json:"full_name"`
	City            string        `bson:"city" json:"city"`
	Country         string        `bson:"country" json:"country"`
	State           uint16        `bson:"state" json:"state"`
	Pincode         uint32        `bson:"pincode" json:"pincode"`
	Qualifications  []string      `bson:"qualifications" json:"qualifications"`
	Specialties     []string      `bson:"specialties" json:"specialties"`
	Languages       []string      `bson:"languages" json:"languages"`
	ConsultationFee uint32        `bson:"consultation_fee" json:"consultation_fee"`
	IsActive        bool          `bson:"is_active" json:"is_active"`
	CreatedAt       time.Time     `bson:"created_at" json:"created_at"`
	UpdatedAt       time.Time     `bson:"updated_at" json:"updated_at"`
}
