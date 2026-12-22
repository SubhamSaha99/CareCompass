package auth

import (
	"github.com/SubhamSaha99/CareCompass/internal/cache"
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	"github.com/SubhamSaha99/CareCompass/internal/modules/tourist"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func AuthRoutes(
	router *gin.RouterGroup,
	cfg *config.EnvConfig,
	db *mongo.Database,
	redisCache *cache.RedisService,
	authRepository *AuthRepository,
) {
	clinicRepository := clinic.NewClinicRepository(db)
	touristRepository := tourist.NewTouristRepository(db)
	authService := NewAuthService(authRepository, clinicRepository, touristRepository, cfg.JwtSecret, cfg.JwtExpiration, redisCache)
	authController := NewAuthController(authService)
	authRoutes := router.Group("/auth")

	authRoutes.POST("/clinic/register", authController.RegisterClinic)
	authRoutes.POST("/clinic/login", authController.LoginClinic)
	authRoutes.POST("/tourist/register", authController.RegisterTourist)
	authRoutes.POST("/tourist/login", authController.LoginTourist)
	authRoutes.POST("/refresh", authController.Refresh)
	authRoutes.POST("/logout", middlewares.AuthMiddleware(cfg.JwtSecret, authRepository), authController.Logout)
}
