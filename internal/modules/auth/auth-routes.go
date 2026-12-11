package auth

import (
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func AuthRoutes(
	router *gin.RouterGroup,
	cfg *config.EnvConfig,
	db *mongo.Database,
){
	authRepository := NewAuthRepository(db)
	clinicRepository := clinic.NewClinicRepository(db)
	authService := NewAuthService(authRepository, clinicRepository, cfg.JwtSecret, cfg.JwtExpiration)
	authController := NewAuthController(authService)
	authRoutes := router.Group("/auth")

	authRoutes.POST("/Register", authController.Register)
	authRoutes.POST("/Login", authController.Login)
}
