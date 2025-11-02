package service

import (
	"errors"
	"os"
	"strconv"
	"time"

	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"github.com/crzie/tpa-backend/repository"
	"github.com/go-playground/validator/v10"
	"github.com/golang-jwt/jwt/v4"
)

type PlaylistServiceImpl struct {
	PlaylistRepository repository.PlaylistRepository
	Validate           *validator.Validate
}

func NewPlaylistServiceImpl(playlistRepository repository.PlaylistRepository, validate *validator.Validate) PlaylistService {
	return &PlaylistServiceImpl{
		PlaylistRepository: playlistRepository,
		Validate:           validate,
	}
}

func (s *PlaylistServiceImpl) Create(playlist request.CreatePlaylistRequest, tokenString string) {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	s.PlaylistRepository.Save(model.Playlist{
		Name:        playlist.Title,
		Description: playlist.Description,
		OwnerID:     uint(userId),
	})
}

func (s *PlaylistServiceImpl) GetAll() []model.Playlist {
	return s.PlaylistRepository.GetAll()
}

func (s *PlaylistServiceImpl) GetUserPlaylists(tokenString string) []model.Playlist {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	return s.PlaylistRepository.GetPlaylistsByUserId(uint(userId))
}

func (s *PlaylistServiceImpl) GetById(playlistId uint) *model.Playlist {
	return s.PlaylistRepository.GetById(playlistId)
}

func (s *PlaylistServiceImpl) AddTrackToPlaylist(request request.PlaylistTrackRequest, tokenString string) error {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	playlist := s.PlaylistRepository.GetById(request.PlaylistId)

	if userId != uint64(playlist.Owner.ID) {
		return errors.New("unauthorized")
	}

	s.PlaylistRepository.AddTrack(model.PlaylistDetail{
		PlaylistID: request.PlaylistId,
		TrackID:    request.TrackId,
		CreatedAt:  time.Now(),
	})

	return nil
}

func (s *PlaylistServiceImpl) Delete(playlistId uint, tokenString string) error {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	playlist := s.PlaylistRepository.GetById(playlistId)

	if userId != uint64(playlist.Owner.ID) {
		return errors.New("unauthorized")
	}

	s.PlaylistRepository.Delete(playlistId)
	return nil
}

func (s *PlaylistServiceImpl) DeleteTrack(request request.PlaylistTrackRequest, tokenString string) error {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	playlist := s.PlaylistRepository.GetById(request.PlaylistId)

	if userId != uint64(playlist.Owner.ID) {
		return errors.New("unauthorized")
	}

	s.PlaylistRepository.DeleteTrack(request.PlaylistId, request.TrackId)
	return nil
}

func (s *PlaylistServiceImpl) GetArtistFeaturesPlaylists(userId uint) []model.Playlist {
	return s.PlaylistRepository.GetArtistFeaturedPlaylists(userId)
}
