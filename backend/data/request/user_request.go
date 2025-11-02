package request

import (
	"mime/multipart"
	"time"
)

type RegisterRequest struct {
	Username string `validate:"required" json:"username"`
	Email    string `validate:"required,email" json:"email"`
	Password string `validate:"required,min=8" json:"password"`
}

type ActivateRequest struct {
	TokenString string `validate:"required" json:"token"`
}

type ValidateUniqueRequest struct {
	Email    string `validate:"required" json:"email"`
	Username string `validate:"required" json:"username"`
}

type LoginRequest struct {
	Email    string `validate:"required" json:"email"`
	Password string `validate:"required" json:"password"`
}

type ForgotPasswordRequest struct {
	Email string `validate:"required,email" json:"email"`
}

type ChangePasswordRequest struct {
	TokenString string `validate:"required" json:"token"`
	Password    string `validate:"required,min=8" json:"password"`
}

type EditProfileRequest struct {
	Gender  *string    `json:"gender"`
	DOB     *time.Time `json:"dob"`
	Country *string    `json:"country"`
}

type GetVerifiedRequest struct {
	Image *multipart.FileHeader `form:"image"`
	About string                `form:"about"`
}

type EditNotificationSettingsRequest struct {
	ArtistNotification   string `json:"artistNotification"`
	FollowerNotification string `json:"followerNotification"`
}

type DecideVerificationRequest struct {
	UserId uint `json:"userId"`
}

type ChangeProfileImageRequest struct {
	Image *multipart.FileHeader `form:"image"`
}

type TrackChangeRequest struct {
	TrackId uint `json:"trackId"`
}
