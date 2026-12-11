package clinic

import (
	"fmt"
	"strconv"
	"strings"
)

type ClinicAddressDTO struct {
	Street     string `json:"street" binding:"required,min=3,max=200"`
	City       string `json:"city" binding:"required,min=2,max=100"`
	State      string `json:"state" binding:"required,min=2,max=100"`
	Country    string `json:"country" binding:"required,min=2,max=100"`
	PostalCode string `json:"postal_code" binding:"required,min=3,max=16"`
}

// GeoJSONPointDTO follows GeoJSON ordering: coordinates are [longitude, latitude].
type GeoJSONPointDTO struct {
	Type        string    `json:"type" binding:"required,eq=Point"`
	Coordinates []float64 `json:"coordinates" binding:"required,len=2"`
}

func (d GeoJSONPointDTO) Validate() error {
	if len(d.Coordinates) != 2 {
		return fmt.Errorf("location.coordinates must contain longitude and latitude")
	}
	longitude, latitude := d.Coordinates[0], d.Coordinates[1]
	if longitude < -180 || longitude > 180 {
		return fmt.Errorf("location longitude must be between -180 and 180")
	}
	if latitude < -90 || latitude > 90 {
		return fmt.Errorf("location latitude must be between -90 and 90")
	}
	return nil
}

// Validate checks coordinate ranges after JSON binding validates the shape.
func (d RegisterClinicDTO) Validate() error {
	return d.Location.Validate()
}

// RegisterClinicDTO is the payload for registering a clinic. The authenticated
// user's ID should be taken from the request context, not accepted from client input.
type RegisterClinicDTO struct {
	Name          string           `json:"name" binding:"required,min=2,max=120"`
	ContactNumber string           `json:"contact_number" binding:"required,min=7,max=20"`
	ContactEmail  string           `json:"contact_email" binding:"omitempty,email,max=254"`
	Address       ClinicAddressDTO `json:"address" binding:"required"`
	Location      GeoJSONPointDTO  `json:"location" binding:"required"`
	Services      []string         `json:"services,omitempty" binding:"omitempty,max=30,dive,required,max=80"`
}

// UpdateClinicDTO contains only editable clinic profile fields. Verification
// status and owner ID are intentionally not client-editable.
type UpdateClinicDTO struct {
	ClinicName    *string           `json:"clinic_name" binding:"omitempty,min=2,max=120"`
	ContactNumber *string           `json:"contact_number" binding:"omitempty,min=7,max=20"`
	ContactEmail  *string           `json:"contact_email" binding:"omitempty,email,max=254"`
	Address       *ClinicAddressDTO `json:"address" binding:"omitempty"`
	Location      *GeoJSONPointDTO  `json:"location" binding:"omitempty"`
	Services      *[]string         `json:"services" binding:"omitempty,max=30,dive,required,max=80"`
}

func (d UpdateClinicDTO) Validate() error {
	if d.Location != nil {
		if err := d.Location.Validate(); err != nil {
			return err
		}
	}
	if d.Address != nil {
		if _, err := strconv.ParseUint(strings.TrimSpace(d.Address.State), 10, 16); err != nil {
			return fmt.Errorf("address.state must be a numeric value that fits uint16")
		}
		if _, err := strconv.ParseUint(strings.TrimSpace(d.Address.PostalCode), 10, 16); err != nil {
			return fmt.Errorf("address.postal_code must be a numeric value that fits uint16")
		}
	}
	return nil
}
