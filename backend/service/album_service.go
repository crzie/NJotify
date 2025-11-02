package service

import (
	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/model"
)

type AlbumService interface {
	Create(albumRequest request.CreateAlbumRequest, tokenString string)
	GetAll() []model.Album
	GetUserAlbums(tokenString string) []model.Album
	GetById(albumId uint) *model.Album
}
