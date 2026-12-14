package doctor

import (
	"context"
	"fmt"
	"regexp"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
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

type DoctorListFilter struct {
	LastIndex   int64
	Limit       int64
	Specialties []string
	State       *uint16
	Pincode     *uint32
	Search      string
}

func (r *Repository) ListByClinicID(ctx context.Context, clinicID bson.ObjectID, query DoctorListFilter) ([]Doctor, error) {
	return r.list(ctx, &clinicID, query)
}

func (r *Repository) ListAll(ctx context.Context, query DoctorListFilter) ([]Doctor, error) {
	return r.list(ctx, nil, query)
}

func (r *Repository) list(ctx context.Context, clinicID *bson.ObjectID, query DoctorListFilter) ([]Doctor, error) {
	filter := bson.D{
		{Key: "is_active", Value: true},
	}
	if clinicID != nil {
		filter = append(filter, bson.E{Key: "clinic_id", Value: *clinicID})
	}
	if len(query.Specialties) > 0 {
		filter = append(filter, bson.E{Key: "specialties", Value: bson.D{{Key: "$in", Value: query.Specialties}}})
	}
	if query.State != nil {
		filter = append(filter, bson.E{Key: "state", Value: *query.State})
	}
	if query.Pincode != nil {
		filter = append(filter, bson.E{Key: "pincode", Value: *query.Pincode})
	}
	if query.Search != "" {
		search := bson.Regex{Pattern: regexp.QuoteMeta(query.Search), Options: "i"}
		filter = append(filter, bson.E{Key: "$or", Value: bson.A{
			bson.D{{Key: "full_name", Value: search}},
			bson.D{{Key: "city", Value: search}},
		}})
	}

	cursor, err := r.collection.Find(
		ctx,
		filter,
		options.Find().
			SetSkip(query.LastIndex).
			SetLimit(query.Limit).
			SetSort(bson.D{{Key: "_id", Value: 1}}),
	)
	if err != nil {
		return nil, fmt.Errorf("list doctors by clinic ID: %w", err)
	}
	defer cursor.Close(ctx)

	doctors := make([]Doctor, 0)
	if err := cursor.All(ctx, &doctors); err != nil {
		return nil, fmt.Errorf("decode doctors by clinic ID: %w", err)
	}
	return doctors, nil
}
