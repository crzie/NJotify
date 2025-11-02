package repository

import (
	"errors"
	"fmt"
	"time"

	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"gorm.io/gorm"
)

type UserRepositoryImpl struct {
	DB *gorm.DB
}

func NewUserRepositoryImpl(db *gorm.DB) UserRepository {
	return &UserRepositoryImpl{DB: db}
}

func (r *UserRepositoryImpl) Save(user model.User) {
	result := r.DB.Create(&user)
	helper.CheckPanic(result.Error)
}

func (r *UserRepositoryImpl) GetAllArtists() []model.User {
	var users []model.User
	result := r.DB.Where("is_artist = ?", true).Find(&users)
	helper.CheckPanic(result.Error)

	return users
}

func (r *UserRepositoryImpl) GetByEmail(email string, isActivated bool) *model.User {
	var user model.User
	result := r.DB.Where("email = ? AND is_activated = ?", email, isActivated).First(&user)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil
	}
	helper.CheckPanic(result.Error)

	return &user
}

func (r *UserRepositoryImpl) Delete(user *model.User) {
	result := r.DB.Delete(user)
	helper.CheckPanic(result.Error)
}

func (r *UserRepositoryImpl) Activate(email string) {
	result := r.DB.Model(&model.User{}).Where("email = ?", email).Update("is_activated", true)
	helper.CheckPanic(result.Error)
}

func (r *UserRepositoryImpl) GetByUsername(username string, isActivated bool) *model.User {
	var user model.User
	result := r.DB.Preload("Playlists").Preload("Albums.Tracks").Where("username = ? AND is_activated = ?", username, isActivated).First(&user)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil
	}
	helper.CheckPanic(result.Error)

	return &user
}

func (r *UserRepositoryImpl) GetById(userId uint) *model.User {
	var user model.User
	result := r.DB.Where("id = ? AND is_activated = ?", userId, true).First(&user)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil
	}
	helper.CheckPanic(result.Error)

	return &user
}

func (r *UserRepositoryImpl) ChangePassword(userId uint, password string) error {
	result := r.DB.Model(&model.User{}).Where("id = ?", userId).Update("password", password)
	return result.Error
}

func (r *UserRepositoryImpl) GetPassword(userId uint) *string {
	user := r.GetById(userId)
	if user == nil {
		return nil
	}

	return &user.Password
}

func (r *UserRepositoryImpl) EditProfile(userId uint, gender *string, dob *time.Time, country *string) error {
	updates := make(map[string]interface{})
	fmt.Println(userId)
	if gender != nil {
		updates["gender"] = *gender
		fmt.Println(*gender)
	}
	if dob != nil {
		updates["dob"] = *dob
		fmt.Println(*dob)
	}
	if country != nil {
		updates["country"] = *country
		fmt.Println(*country)
	}

	result := r.DB.Model(&model.User{}).Where("id = ?", userId).Updates(updates)
	return result.Error
}

func (r *UserRepositoryImpl) ChangeBanner(userId uint, path string) error {
	result := r.DB.Model(&model.User{}).Where("id = ?", userId).Update("banner_path", path)
	return result.Error
}

func (r *UserRepositoryImpl) ChangeAbout(userId uint, about string) error {
	result := r.DB.Model(&model.User{}).Where("id = ?", userId).Update("about_me", about)
	return result.Error
}

func (r *UserRepositoryImpl) ChangeArtistNotification(userId uint, notificationType string) error {
	result := r.DB.Model(&model.User{}).Where("id = ?", userId).Update("artist_notification", notificationType)
	return result.Error
}

func (r *UserRepositoryImpl) ChangeFollowerNotification(userId uint, notificationType string) error {
	result := r.DB.Model(&model.User{}).Where("id = ?", userId).Update("follower_notification", notificationType)
	return result.Error
}

func (r *UserRepositoryImpl) GetVerificationRequests() []model.User {
	var users []model.User
	r.DB.Model(&model.User{}).Where("banner_path IS NOT NULL AND about_me IS NOT NULL AND is_artist = ?", false).Find(&users)
	return users
}

func (r *UserRepositoryImpl) AcceptVerificationRequest(userId uint) {
	r.DB.Model(&model.User{}).Where("id = ?", userId).Update("is_artist", true)
}

func (r *UserRepositoryImpl) RejectVerificationRequest(userId uint) {
	updates := map[string]interface{}{
		"banner_path": nil,
		"about_me":    nil,
	}

	r.DB.Model(&model.User{}).Where("id = ?", userId).Updates(updates)
}

func (r *UserRepositoryImpl) ChangeImage(userId uint, path string) error {
	result := r.DB.Model(&model.User{}).Where("id = ?", userId).Update("image_path", path)
	return result.Error
}
