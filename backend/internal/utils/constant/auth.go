package constant

import "time"

const (
	UserTypeClinic  uint16 = 1
	UserTypeTourist uint16 = 2

	LoginAttemptLimit  = 5
	LoginBlockDuration = 15 * time.Minute
	RefreshTokenExpiry = 24 * time.Hour
)
