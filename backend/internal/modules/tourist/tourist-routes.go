package tourist

import (
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func TouristRoutes(router *gin.RouterGroup, cfg *config.EnvConfig, db *mongo.Database, sessions middlewares.SessionValidator) {
	repository := NewTouristRepository(db)
	service := NewTouristService(repository)
	controller := NewTouristController(service)

	touristRoutes := router.Group("/tourists")
	touristRoutes.Use(middlewares.AuthMiddleware(cfg.JwtSecret, sessions))
	touristRoutes.GET("/tourist-profile", controller.GetProfile)
	touristRoutes.PATCH("/tourist-profile", controller.UpdateProfile)
}
