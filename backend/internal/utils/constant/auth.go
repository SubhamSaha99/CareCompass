package constant

import "time"

const (
	LoginAttemptLimit  = 5
	LoginBlockDuration = 15 * time.Minute
	RefreshTokenExpiry = 24 * time.Hour
)