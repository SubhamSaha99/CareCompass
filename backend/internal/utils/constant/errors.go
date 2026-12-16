package constant

import "errors"

var (
	ErrEmailAlreadyExists     = errors.New("email already exists")
	ErrInvalidCredentials     = errors.New("invalid email or password")
	ErrLoginRateLimited       = errors.New("too many login attempts")
	ErrInvalidSession         = errors.New("invalid or expired session")
	ErrNoClinicFieldsToUpdate = errors.New("no clinic fields supplied for update")
	ErrInvalidDetails         = errors.New("invalid doctor details")
)
