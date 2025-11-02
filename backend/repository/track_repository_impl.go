package repository

import (
	"errors"

	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"gorm.io/gorm"
)

type TrackRepositoryImpl struct {
	DB *gorm.DB
}

func NewTrackRepositoryImpl(db *gorm.DB) TrackRepository {
	return &TrackRepositoryImpl{DB: db}
}

func (r *TrackRepositoryImpl) GetAll() []model.Track {
	var tracks []model.Track
	result := r.DB.Find(&tracks)
	helper.CheckPanic(result.Error)

	return tracks
}

func (r *TrackRepositoryImpl) GetById(trackId uint) *model.Track {
	var track model.Track
	result := r.DB.Preload("Album.Tracks").Preload("Album.Owner").Where("id = ?", trackId).First(&track)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil
	}
	helper.CheckPanic(result.Error)

	return &track
}

func (r *TrackRepositoryImpl) GetTopTracksByUserId(userId uint, number int) []model.Track {
	var tracks []model.Track
	r.DB.Joins("JOIN albums ON albums.id = tracks.album_id").Where("owner_id = ?", userId).
		Preload("Album.Tracks").
		Preload("Album.Owner").
		Order("listen_count DESC").
		Limit(number).
		Find(&tracks)

	return tracks
}

func (r *TrackRepositoryImpl) GetTopTracksByAlbumId(albumId uint, number int) []model.Track {
	var tracks []model.Track
	r.DB.Preload("Album.Tracks").Preload("Album.Owner").
		Order("listen_count DESC").
		Limit(number).
		Where("album_id = ?", albumId).
		Find(&tracks)

	return tracks
}

func (r *TrackRepositoryImpl) GetTopTracksByPlaylistId(playlistId uint, number int) []model.Track {
	var tracks []model.Track
	r.DB.Joins("JOIN playlist_details ON playlist_details.track_id = tracks.id").Where("playlist_id = ?", playlistId).
		Preload("Album.Tracks").
		Preload("Album.Owner").
		Order("listen_count DESC").
		Limit(number).
		Find(&tracks)

	return tracks
}

func (r *TrackRepositoryImpl) AddTrackListenCount(trackId uint) {
    result := r.DB.Model(&model.Track{}).Where("id = ?", trackId).UpdateColumn("listen_count",  gorm.Expr("listen_count + ?", 1))
    helper.CheckPanic(result.Error)
}