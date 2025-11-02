package service

import (
	"errors"
	"os"
	"strconv"
	"time"
	"unicode"

	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"github.com/crzie/tpa-backend/repository"
	"github.com/go-playground/validator/v10"
	"github.com/golang-jwt/jwt/v4"
	"golang.org/x/crypto/bcrypt"
)

type UserServiceImpl struct {
	UserRepository repository.UserRepository
	RedisService   RedisService
	Validate       *validator.Validate
}

func NewUserServiceImpl(userRepository repository.UserRepository, redisService RedisService, validate *validator.Validate) UserService {
	return &UserServiceImpl{
		UserRepository: userRepository,
		RedisService:   redisService,
		Validate:       validate,
	}
}

func (s *UserServiceImpl) Create(user request.RegisterRequest) *string {
	err := s.Validate.Struct(user)
	helper.CheckPanic(err)

	encrypted, err := bcrypt.GenerateFromPassword([]byte(user.Password), 10)
	helper.CheckPanic(err)

	userModel := model.User{
		Username:             user.Username,
		Email:                user.Email,
		Password:             string(encrypted),
		IsActivated:          false,
		Gender:               nil,
		DOB:                  nil,
		Country:              nil,
		IsArtist:             false,
		ImagePath:            nil,
		BannerPath:           nil,
		AboutMe:              nil,
		ArtistNotification:   "",
		FollowerNotification: "",
		Albums:               []model.Album{},
		Playlists:            []model.Playlist{},
	}

	s.UserRepository.Save(userModel)

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject:   user.Email,
		ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Minute * 30)),
	})
	tokenString, err := token.SignedString([]byte(os.Getenv("JWT_SECRET")))
	helper.CheckPanic(err)

	return &tokenString
}

func (s *UserServiceImpl) GetAllArtists() []model.User {
	return s.UserRepository.GetAllArtists()
}

func (s *UserServiceImpl) VerifyPassword(password string) bool {
    if len(password) < 8 {
        return false
    }

    hasUpper := false
    hasLower := false
    hasNumber := false
    for _, c := range password {
        if unicode.IsLower(c) {
            hasLower = true
        } else if unicode.IsUpper(c) {
            hasUpper = true
        } else if unicode.IsDigit(c) {
            hasNumber = true
        }
    }

    return hasUpper && hasLower && hasNumber 
}

func (s *UserServiceImpl) GetByEmail(email string, isActivated bool) *model.User {
	return s.UserRepository.GetByEmail(email, isActivated)
}

func (s *UserServiceImpl) GetByUsername(username string, isActivated bool) *model.User {
	user_db := s.UserRepository.GetByUsername(username, isActivated)
	if user_db == nil {
		return nil
	}

	return user_db
}

func (s *UserServiceImpl) Delete(user *model.User) {
	s.UserRepository.Delete(user)
}

func (s *UserServiceImpl) Activate(activateRequest request.ActivateRequest) {
	err := s.Validate.Struct(activateRequest)
	helper.CheckPanic(err)

	token, _ := jwt.ParseWithClaims(activateRequest.TokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	if token.Valid {
		s.UserRepository.Activate(claims.Subject)
	}
}

func (s *UserServiceImpl) Authenticate(credentials request.LoginRequest) *string {
	err := s.Validate.Struct(credentials)
	helper.CheckPanic(err)

	user := s.UserRepository.GetByEmail(credentials.Email, true)
	if user == nil {
		return nil
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(credentials.Password))
	if err != nil {
		return nil
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject: strconv.Itoa(int(user.ID)),
	})
	tokenString, err := token.SignedString([]byte(os.Getenv("JWT_SECRET")))
	helper.CheckPanic(err)

	return &tokenString
}

func (s *UserServiceImpl) GetAuth(tokenString string) *model.User {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	return s.UserRepository.GetById(uint(userId))
}

func (s *UserServiceImpl) CreateForgetPasswordToken(id uint) *string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject:   strconv.Itoa(int(id)),
		ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Minute * 30)),
	})
	tokenString, err := token.SignedString([]byte(os.Getenv("JWT_SECRET")))
	helper.CheckPanic(err)

	return &tokenString
}

func (s *UserServiceImpl) GetByToken(tokenString string) *model.User {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	if token.Valid {
		return s.UserRepository.GetById(uint(userId))
	}
	return nil
}

func (s *UserServiceImpl) ChangePassword(request request.ChangePasswordRequest) error {
	err := s.Validate.Struct(request)
	helper.CheckPanic(err)

	token, _ := jwt.ParseWithClaims(request.TokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	if err != nil || !token.Valid {
		return errors.New("expired/invalid token")
	}

	currentPassword := s.UserRepository.GetPassword(uint(userId))
	if err := bcrypt.CompareHashAndPassword([]byte(*currentPassword), []byte(request.Password)); err == nil {
		return errors.New("same password")
	}

    if !s.VerifyPassword(request.Password) {
        return errors.New("invalid password")
    }

	encrypted, err := bcrypt.GenerateFromPassword([]byte(request.Password), 10)
	helper.CheckPanic(err)

	return s.UserRepository.ChangePassword(uint(userId), string(encrypted))
}

func (s *UserServiceImpl) EditProfile(request request.EditProfileRequest, tokenString string) error {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	return s.UserRepository.EditProfile(uint(userId), request.Gender, request.DOB, request.Country)
}

func (s *UserServiceImpl) GetVerified(about string, bannerPath string, tokenString string) error {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	if err := s.UserRepository.ChangeAbout(uint(userId), about); err != nil {
		return err
	}

	if err := s.UserRepository.ChangeBanner(uint(userId), bannerPath); err != nil {
		return err
	}

	return nil
}

func (s *UserServiceImpl) EditNotificationSettings(request request.EditNotificationSettingsRequest, tokenString string) error {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	if err := s.UserRepository.ChangeArtistNotification(uint(userId), request.ArtistNotification); err != nil {
		return err
	}

	if err := s.UserRepository.ChangeFollowerNotification(uint(userId), request.FollowerNotification); err != nil {
		return err
	}

	return nil
}

func (s *UserServiceImpl) GetVerificationRequests() []model.User {
	return s.UserRepository.GetVerificationRequests()
}

func (s *UserServiceImpl) AcceptVerificationRequest(userId uint) {
	s.UserRepository.AcceptVerificationRequest(userId)
}

func (s *UserServiceImpl) RejectVerificationRequest(userId uint) {
	s.UserRepository.RejectVerificationRequest(userId)
}

func (s *UserServiceImpl) ChangeImage(tokenString string, imagePath string) error {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	return s.UserRepository.ChangeImage(uint(userId), imagePath)
}

func (s *UserServiceImpl) GetUserIdFromToken(tokenString string) uint {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	return uint(userId)
}

func (s *UserServiceImpl) GetById(userId uint) *model.User {
	return s.UserRepository.GetById(userId)
}
