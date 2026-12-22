package main

import (
	"context"
	"log/slog"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/cache"
	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/database"
	"github.com/SubhamSaha99/CareCompass/internal/middlewares"
	"github.com/SubhamSaha99/CareCompass/internal/modules/auth"
	"github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
	"github.com/SubhamSaha99/CareCompass/internal/modules/doctor"
	"github.com/SubhamSaha99/CareCompass/internal/modules/tourist"
	"github.com/SubhamSaha99/CareCompass/internal/server"
	"github.com/gin-gonic/gin"
)

func main() {
	// Loading Environment varables
	cfg, err := config.LoadEnv()

	if err != nil {
		slog.Error("Failed to load Environment", "error", err)
		return
	}

	// Initialize & ping database
	ctx, cancel := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)
	defer cancel()

	mongoClient, db, err := database.ConnectMongo(ctx, cfg.MongoURI, cfg.MongoDatabase)
	if err != nil {
		slog.Error("Database initialization failed", "error", err)
		return
	}
	if err := database.EnsureIndexes(ctx, db); err != nil {
		slog.Error("Database index initialization failed", "error", err)
		database.DisconnectMongo(context.Background(), mongoClient)
		return
	}

	// Initializing redis.
	redisCtx, redisCancel := context.WithTimeout(context.Background(), 5*time.Second)
	redisService, err := cache.ConnectRedis(
		redisCtx,
		cfg.RedisAddr,
		cfg.RedisPassword,
		cfg.RedisDB,
	)
	redisCancel()
	if err != nil {
		slog.Error("Redis initialization failed", "error", err)
		database.DisconnectMongo(context.Background(), mongoClient)
		return
	}
	defer func() {
		if err := redisService.Close(); err != nil {
			slog.Error("Redis shutdown failed", "error", err)
		}
	}()

	// Initialize application server
	app := gin.Default()
	app.Use(middlewares.CORS(cfg.CORSAllowedOrigins))

	api := app.Group("/api/v1")
	authRepository := auth.NewAuthRepository(db)
	auth.AuthRoutes(api, cfg, db, redisService, authRepository)
	clinic.ClinicRoutes(api, cfg, db, redisService, authRepository)
	doctor.DoctorRoutes(api, cfg, db, redisService, authRepository)
	tourist.TouristRoutes(api, cfg, db, authRepository)

	httpServer := server.New(app, cfg.Port)
	httpServer.RunServer(mongoClient)

}
