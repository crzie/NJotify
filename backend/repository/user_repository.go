package repository

import (
	"time"

	"github.com/crzie/tpa-backend/model"
)

type UserRepository interface {
	Save(user model.User)
    GetAllArtists() []model.User
	GetByEmail(email string, isActivated bool) *model.User
	Delete(user *model.User)
	Activate(email string)
	GetByUsername(username string, isActivated bool) *model.User
	GetById(userId uint) *model.User
	ChangePassword(userId uint, password string) error
	GetPassword(userId uint) *string
	EditProfile(userId uint, gender *string, dob *time.Time, country *string) error
	ChangeBanner(userId uint, path string) error
	ChangeAbout(userId uint, about string) error
	ChangeArtistNotification(userId uint, notificationType string) error
	ChangeFollowerNotification(userId uint, notificationType string) error
	GetVerificationRequests() []model.User
	AcceptVerificationRequest(userId uint)
	RejectVerificationRequest(userId uint)
	ChangeImage(userId uint, path string) error
}
