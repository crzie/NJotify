package service

import (
	"github.com/crzie/tpa-backend/data/response"
	"github.com/crzie/tpa-backend/model"
)

type FollowService interface {
	Follow(tokenString string, followingId uint)
	Unfollow(tokenString string, followingId uint)
	GetAllFollowers(followingId uint) []model.Follow
	GetAllFollowings(followerId uint) []model.Follow
    GetMutuals(tokenString string, userId uint) []response.UserResponse
}