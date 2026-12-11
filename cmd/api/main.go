package main

import (
	"context"
	"log/slog"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/config"
	"github.com/SubhamSaha99/CareCompass/internal/database"
	"github.com/SubhamSaha99/CareCompass/internal/modules/auth"
	"github.com/SubhamSaha99/CareCompass/internal/modules/clinic"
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

	// Connecting & ping database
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

	//application server
	app := gin.Default()

	api := app.Group("/api/v1")
	auth.AuthRoutes(api, cfg, db)
	clinic.ClinicRoutes(api, cfg, db)

	httpServer := server.New(app, cfg.Port)
	httpServer.RunServer(mongoClient)

}
