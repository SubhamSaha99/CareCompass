package server

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/SubhamSaha99/CareCompass/internal/database"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type Server struct {
	httpServer *http.Server
}

func New(handler http.Handler, port string) *Server {
	return &Server{
		httpServer: &http.Server{
			Addr:         ":" + port,
			Handler:      handler,
			ReadTimeout:  15 * time.Second,
			WriteTimeout: 15 * time.Second,
			IdleTimeout:  60 * time.Second,
		},
	}
}

// Start starts the HTTP server and blocks until it stops.
func (s *Server) RunServer(mongoClient *mongo.Client) {
	serverError := make(chan error, 1)

	go func() {
		slog.Info("Starting HTTP server", "address", s.httpServer.Addr)
		serverError <- s.httpServer.ListenAndServe()
	}()

	signalCtx, stop := signal.NotifyContext(
		context.Background(),
		os.Interrupt,
		syscall.SIGTERM,
	)
	defer stop()

	select {
	case err := <-serverError:
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			slog.Error("HTTP server failed", "error", err)
		}

	case <-signalCtx.Done():
		slog.Info("Shutdown signal received")

		shutdownCtx, cancel := context.WithTimeout(
			context.Background(),
			10*time.Second,
		)
		if err := s.Shutdown(shutdownCtx); err != nil {
			slog.Error("HTTP shutdown failed", "error", err)
		}
		cancel()

		// Wait for ListenAndServe to return after shutdown.
		if err := <-serverError; err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			slog.Error("HTTP server stopped with an error", "error", err)
		}
	}

	ctx, cancel := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)
	database.DisconnectMongo(ctx, mongoClient)
	cancel()
}

// Shutdown gracefully shuts down the HTTP server.
func (s *Server) Shutdown(
	ctx context.Context,
) error {
	slog.Info("Gracefully shutting down HTTP server")

	if err := s.httpServer.Shutdown(ctx); err != nil {
		slog.Error("Graceful shutdown failed", "error", err)

		return s.httpServer.Close()
	}
	slog.Info("HTTP server stopped successfully")
	return nil
}
