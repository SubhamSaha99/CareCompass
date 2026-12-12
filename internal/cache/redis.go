package cache

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"github.com/redis/go-redis/v9"
)

type RedisService struct {
	client *redis.Client
}

// ConnectRedis creates the client and checks the connection before returning.
// go-redis manages its connection pool and reconnects when connections drop.
func ConnectRedis(ctx context.Context, addr, password string, db int) (*RedisService, error) {
	client := redis.NewClient(&redis.Options{
		Addr:     addr,
		Password: password,
		DB:       db,
		OnConnect: func(ctx context.Context, conn *redis.Conn) error {
			slog.Info("Redis connection established")
			return nil
		},
	})

	if err := client.Ping(ctx).Err(); err != nil {
		_ = client.Close()
		return nil, fmt.Errorf("ping Redis: %w", err)
	}

	slog.Info("Redis ready")
	return &RedisService{client: client}, nil
}

func (s *RedisService) GetClient() *redis.Client {
	return s.client
}

// Pipeline returns a pipeline. Queue commands on it and call Exec(ctx).
func (s *RedisService) Pipeline() redis.Pipeliner {
	return s.client.Pipeline()
}

// Get returns redis.Nil when the key does not exist.
func (s *RedisService) Get(ctx context.Context, key string) (string, error) {
	return s.client.Get(ctx, key).Result()
}

// Set stores a value without expiry when ttl is zero, or with expiry when ttl is positive.
func (s *RedisService) Set(ctx context.Context, key, value string, ttl time.Duration) error {
	if ttl < 0 {
		return fmt.Errorf("Redis TTL cannot be negative")
	}
	return s.client.Set(ctx, key, value, ttl).Err()
}

func (s *RedisService) Increment(ctx context.Context, key string) (int64, error) {
	return s.client.Incr(ctx, key).Result()
}

func (s *RedisService) Decrement(ctx context.Context, key string) (int64, error) {
	return s.client.Decr(ctx, key).Result()
}

func (s *RedisService) Expire(ctx context.Context, key string, ttl time.Duration) error {
	if ttl < 0 {
		return fmt.Errorf("Redis TTL cannot be negative")
	}
	return s.client.Expire(ctx, key, ttl).Err()
}

func (s *RedisService) Delete(ctx context.Context, key string) error {
	return s.client.Del(ctx, key).Err()
}

func (s *RedisService) Exists(ctx context.Context, key string) (bool, error) {
	count, err := s.client.Exists(ctx, key).Result()
	return count > 0, err
}

func (s *RedisService) TTL(ctx context.Context, key string) (time.Duration, error) {
	return s.client.TTL(ctx, key).Result()
}

func (s *RedisService) SetWithTTL(ctx context.Context, key, value string, ttl time.Duration) error {
	if ttl <= 0 {
		return fmt.Errorf("Redis TTL must be positive")
	}
	return s.client.Set(ctx, key, value, ttl).Err()
}

func (s *RedisService) Close() error {
	if err := s.client.Close(); err != nil {
		return fmt.Errorf("close Redis client: %w", err)
	}
	slog.Info("Redis connection closed gracefully")
	return nil
}
