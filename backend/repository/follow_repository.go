package repository

import "github.com/crzie/tpa-backend/model"

type FollowRepository interface {
	Save(follow model.Follow)
	Delete(followerId uint, followingId uint)
	GetAllFollowings(followerId uint) []model.Follow
	GetAllFollowers(followingId uint) []model.Follow
}
