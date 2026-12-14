package auth

import "time"

type RegisterDTO struct {
	ClinicName string `json:"clinic_name" binding:"required,min=2,max=120"`
	Mobile     string `json:"mobile" binding:"required,min=7,max=20"`
	Email      string `json:"email" binding:"required,email"`
	Type       uint16 `json:"type" binding:"required"`
	Password   string `json:"password" binding:"required,min=8"`
}

type LoginDTO struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type LoginResponseDTO struct {
	User      UserResponseDTO `json:"user"`
	Token     string          `json:"access_token"`
	TokenType string          `json:"token_type"`
}

type UserResponseDTO struct {
	ID        string    `json:"id"`
	Username  string    `json:"username"`
	Email     string    `json:"email"`
	CreatedAt time.Time `json:"created_at"`
}
