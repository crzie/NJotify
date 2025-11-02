package service

import (
	"context"
	"encoding/json"
	"time"

	"github.com/crzie/tpa-backend/helper"
	"github.com/redis/go-redis/v9"
)

type RedisServiceImpl struct {
	client  *redis.Client
	context context.Context
}

func NewRedisServiceImpl() RedisService {
	return &RedisServiceImpl{
		client: redis.NewClient(&redis.Options{
			Addr:     "localhost:6379",
			Password: "",
			DB:       0,
		}),
		context: context.Background(),
	}
}

func (s *RedisServiceImpl) SetData(key string, data interface{}, expiration time.Duration) error {
	// serialize
	jsonString, err := json.Marshal(data)
	helper.CheckPanic(err)

	// save to redis
	result := s.client.Set(s.context, key, jsonString, expiration)

	return result.Err()
}

func (s *RedisServiceImpl) GetData(key string, out interface{}) error {
	result := s.client.Get(s.context, key)
	if result.Err() != nil {
		return result.Err()
	}

	jsonString, err := result.Result()
	if err != nil {
		return err
	}

	return json.Unmarshal([]byte(jsonString), out)
}

func (s *RedisServiceImpl) ClearKey(key string) error {
	result := s.client.Del(s.context, key)
	return result.Err()
}

// func (s *RedisService) GetUserQueue(userId uint) (error, response.TrackResponse) {

// }

// func Example() {
//     redisService := NewRedisServiceImpl()
//     redisService.SetData("key", response.UserResponse{}, time.Second*10)

//     var value response.UserResponse
//     redisService.GetData("key", &value)
// }
