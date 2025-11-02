package service

import (
	"os"
	"strconv"

	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"github.com/crzie/tpa-backend/repository"
	"github.com/go-playground/validator/v10"
	"github.com/golang-jwt/jwt/v4"
)

type AlbumServiceImpl struct {
	AlbumRepository repository.AlbumRepository
	Validate        *validator.Validate
}

func NewAlbumServiceImpl(albumRepository repository.AlbumRepository, validate *validator.Validate) AlbumService {
	return &AlbumServiceImpl{
		AlbumRepository: albumRepository,
		Validate:        validate,
	}
}

func (s *AlbumServiceImpl) Create(albumRequest request.CreateAlbumRequest, tokenString string) {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	album := model.Album{
		Name:      albumRequest.AlbumName,
		ImagePath: albumRequest.AlbumImagePath,
		OwnerID:   uint(userId),
	}

	for i := range albumRequest.TrackNames {
		album.Tracks = append(album.Tracks, model.Track{
			Name:        albumRequest.TrackNames[i],
			ListenCount: 0,
			AudioPath:   albumRequest.AudioPaths[i],
		})
	}

	s.AlbumRepository.Save(album)
}

func (s *AlbumServiceImpl) GetAll() []model.Album {
	return s.AlbumRepository.GetAll()
}

func (s *AlbumServiceImpl) GetUserAlbums(tokenString string) []model.Album {
	token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	return s.AlbumRepository.GetAlbumsByUserId(uint(userId))
}

func (s *AlbumServiceImpl) GetById(albumId uint) *model.Album {
	return s.AlbumRepository.GetById(albumId)
}
