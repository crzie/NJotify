package repository

import (
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"gorm.io/gorm"
)

type FollowRepositoryImpl struct {
	DB *gorm.DB
}

func NewFollowRepositoryImpl(db *gorm.DB) FollowRepository {
	return &FollowRepositoryImpl{DB: db}
}

func (r *FollowRepositoryImpl) Save(follow model.Follow) {
	result := r.DB.Create(&follow)
	helper.CheckPanic(result.Error)
}

func (r *FollowRepositoryImpl) Delete(followerId uint, followingId uint) {
	r.DB.Where("follower_id = ? AND following_id = ?", followerId, followingId).Delete(&model.Follow{})
}

func (r *FollowRepositoryImpl) GetAllFollowers(followingId uint) []model.Follow {
	var follows []model.Follow
	r.DB.Preload("Follower").Where("following_id = ?", followingId).Find(&follows)

	return follows
}

func (r *FollowRepositoryImpl) GetAllFollowings(followerId uint) []model.Follow {
	var follows []model.Follow
	r.DB.Preload("Following").Where("follower_id = ?", followerId).Find(&follows)

	return follows
}
