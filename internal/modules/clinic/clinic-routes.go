package clinic

import (
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func ClinicRoutes(router *gin.RouterGroup, cfg *config.EnvConfig, db *mongo.Database) {
	repository := NewClinicRepository(db)
	service := NewClinicService(repository)
	controller := NewClinicController(service)

	clinicRoutes := router.Group("/clinics")
	clinicRoutes.Use(middlewares.AuthMiddleware(cfg.JwtSecret))
	clinicRoutes.GET("/profile", controller.GetProfile)
	clinicRoutes.PATCH("/me", controller.UpdateProfile)
}
