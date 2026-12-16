package clinic

import (
	"github.com/SubhamSaha99/CareCompass/internal/cache"
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func ClinicRoutes(
	router *gin.RouterGroup,
	cfg *config.EnvConfig,
	db *mongo.Database,
	redisCache *cache.RedisService,
	sessions middlewares.SessionValidator,
) {
	repository := NewClinicRepository(db)
	service := NewClinicService(repository, redisCache)
	controller := NewClinicController(service)

	clinicRoutes := router.Group("/clinics")
	clinicRoutes.Use(middlewares.AuthMiddleware(cfg.JwtSecret, sessions))
	clinicRoutes.GET("/clinic-profile", controller.GetProfile)
	clinicRoutes.PATCH("/clinic-profile", controller.UpdateProfile)
}
