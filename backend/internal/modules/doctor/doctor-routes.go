package doctor

import (
	"github.com/SubhamSaha99/CareCompass/internal/cache"
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	clinicmodule "github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func DoctorRoutes(router *gin.RouterGroup, cfg *config.EnvConfig, db *mongo.Database, redisCache *cache.RedisService) {
	doctorRepository := NewRepository(db)
	clinicRepository := clinicmodule.NewClinicRepository(db)
	service := NewService(doctorRepository, clinicRepository, redisCache)
	controller := NewController(service)

	router.POST("/doctors/add", middlewares.AuthMiddleware(cfg.JwtSecret), controller.AddDoctor)
	router.GET("/clinics/:clinicID/doctors", controller.DoctorListByClinicID)
	router.GET("/doctors/search", controller.SearchDoctors)
}
