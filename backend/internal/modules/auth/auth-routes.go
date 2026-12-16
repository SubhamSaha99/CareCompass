package auth

import (
	"github.com/SubhamSaha99/CareCompass/internal/cache"
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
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
	authService := NewAuthService(authRepository, clinicRepository, cfg.JwtSecret, cfg.JwtExpiration, redisCache)
	authController := NewAuthController(authService)
	authRoutes := router.Group("/auth")

	authRoutes.POST("/Register", authController.Register)
	authRoutes.POST("/Login", authController.Login)
	authRoutes.POST("/Refresh", authController.Refresh)
	authRoutes.POST("/Logout", middlewares.AuthMiddleware(cfg.JwtSecret, authRepository), authController.Logout)
}
