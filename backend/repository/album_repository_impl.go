package repository

import (
	"errors"

	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"gorm.io/gorm"
)

type AlbumRepositoryImpl struct {
	DB *gorm.DB
}

func NewAlbumRepositoryImpl(db *gorm.DB) AlbumRepository {
	return &AlbumRepositoryImpl{DB: db}
}

func (r *AlbumRepositoryImpl) Save(album model.Album) {
	result := r.DB.Create(&album)
	helper.CheckPanic(result.Error)
}

func (r *AlbumRepositoryImpl) GetAll() []model.Album {
	var albums []model.Album
	result := r.DB.Find(&albums)
	helper.CheckPanic(result.Error)

	return albums
}

func (r *AlbumRepositoryImpl) GetAlbumsByUserId(userId uint) []model.Album {
	var albums []model.Album
	r.DB.Preload("Owner").Preload("Tracks").Where("owner_id = ?", userId).Find(&albums)

	return albums
}

func (r *AlbumRepositoryImpl) GetById(albumId uint) *model.Album {
	var album model.Album
	result := r.DB.Preload("Tracks.Album.Owner").Preload("Owner.Albums").Where("id = ?", albumId).First(&album)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil
	}
	helper.CheckPanic(result.Error)

	return &album
}
