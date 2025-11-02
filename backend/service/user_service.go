package service

import (
	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/model"
)

type UserService interface {
	Create(user request.RegisterRequest) *string
	GetAllArtists() []model.User
    VerifyPassword(password string) bool
	GetByEmail(email string, isActivated bool) *model.User
	GetByUsername(username string, isActivated bool) *model.User
	Delete(user *model.User)
	Activate(activateRequest request.ActivateRequest)
	Authenticate(credentials request.LoginRequest) *string
	GetAuth(tokenString string) *model.User
	CreateForgetPasswordToken(id uint) *string
	GetByToken(tokenString string) *model.User
	ChangePassword(request request.ChangePasswordRequest) error
	EditProfile(request request.EditProfileRequest, tokenString string) error
	GetVerified(about string, bannerPath string, tokenString string) error
	EditNotificationSettings(request request.EditNotificationSettingsRequest, tokenString string) error
	GetVerificationRequests() []model.User
	AcceptVerificationRequest(userId uint)
	RejectVerificationRequest(userId uint)
	ChangeImage(tokenString string, imagePath string) error
	GetUserIdFromToken(tokenString string) uint
	GetById(userId uint) *model.User
}
