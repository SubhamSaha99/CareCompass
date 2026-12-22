package auth

import "time"

type ClinicRegisterDTO struct {
	ClinicName string `json:"clinic_name" binding:"required,min=2,max=120"`
	Mobile     string `json:"mobile" binding:"required,min=7,max=20"`
	Email      string `json:"email" binding:"required,email"`
	Password   string `json:"password" binding:"required,min=8"`
}

type TouristRegisterDTO struct {
	FullName string `json:"full_name" binding:"required,min=2,max=120"`
	Mobile   string `json:"mobile" binding:"required,min=7,max=20"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

type LoginDTO struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type RefreshTokenDTO struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

type LoginResponseDTO struct {
	Token        string          `json:"access_token"`
	RefreshToken string          `json:"refresh_token"`
	TokenType    string          `json:"token_type"`
	ExpiresIn    int64           `json:"expires_in"`
	User         UserResponseDTO `json:"user"`
}

type TokenPairDTO struct {
	Token        string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	TokenType    string `json:"token_type"`
	ExpiresIn    int64  `json:"expires_in"`
}

type UserResponseDTO struct {
	ID        string    `json:"id"`
	Username  string    `json:"username"`
	Email     string    `json:"email"`
	CreatedAt time.Time `json:"created_at"`
}
