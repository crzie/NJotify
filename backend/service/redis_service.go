package service

import "time"

type RedisService interface {
	SetData(key string, data interface{}, expiration time.Duration) error
	GetData(key string, out interface{}) error
	ClearKey(key string) error
}