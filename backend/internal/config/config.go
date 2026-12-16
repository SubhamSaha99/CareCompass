package config

import (
	"fmt"
	"log/slog"
	"strings"
	"time"

	"github.com/ilyakaznacheev/cleanenv"
)

type EnvConfig struct {
	Env                string        `env:"ENV" env-default:"developement"`
	Port               string        `env:"PORT" env-default:"6060"`
	JwtSecret          string        `env:"JWT_SECRET"`
	JwtExpiration      time.Duration `env:"JWT_EXPIRATION" env-default:"15m"`
	MongoURI           string        `env:"MONGO_URI" env-default:"mongodb://root:root@localhost:27017/?authSource=admin"`
	MongoDatabase      string        `env:"MONGO_DATABASE" env-default:"care_compass"`
	RedisAddr          string        `env:"REDIS_ADDR" env-default:"localhost:6379"`
	RedisPassword      string        `env:"REDIS_PASSWORD"`
	RedisDB            int           `env:"REDIS_DB" env-default:"0"`
	CORSAllowedOrigins string        `env:"CORS_ALLOWED_ORIGINS" env-default:"http://localhost:5173,http://127.0.0.1:5173"`
}

func LoadEnv() (*EnvConfig, error) {
	var config EnvConfig
	if err := cleanenv.ReadConfig("./.env", &config); err != nil {
		return nil, fmt.Errorf("Error loading env %w", err)
	}
	config.JwtSecret = strings.TrimSpace(config.JwtSecret)
	if len([]byte(config.JwtSecret)) < 32 {
		return nil, fmt.Errorf("JWT_SECRET must contain at least 32 bytes")
	}
	if config.JwtExpiration <= 0 {
		return nil, fmt.Errorf("JWT_EXPIRATION must be positive")
	}
	if config.JwtExpiration > 15*time.Minute {
		slog.Warn("JWT_EXPIRATION exceeds the 15-minute access token maximum; using 15m")
		config.JwtExpiration = 15 * time.Minute
	}
	return &config, nil
}
