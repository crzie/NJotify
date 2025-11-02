package repository

import (
	"errors"

	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"gorm.io/gorm"
)

type PlaylistRepositoryImpl struct {
	DB *gorm.DB
}

func NewPlaylistRepositoryImpl(db *gorm.DB) PlaylistRepository {
	return &PlaylistRepositoryImpl{DB: db}
}

func (r *PlaylistRepositoryImpl) Save(playlist model.Playlist) {
	result := r.DB.Create(&playlist)
	helper.CheckPanic(result.Error)
}

func (r *PlaylistRepositoryImpl) GetAll() []model.Playlist {
    var playlists []model.Playlist
    result := r.DB.Find(&playlists)
    helper.CheckPanic(result.Error)

    return playlists
}

func (r *PlaylistRepositoryImpl) GetPlaylistsByUserId(userId uint) []model.Playlist {
	var playlists []model.Playlist
	r.DB.Preload("Details.Track").Preload("Owner").Where("owner_id = ?", userId).Find(&playlists)

	return playlists
}

func (r *PlaylistRepositoryImpl) GetById(playlistId uint) *model.Playlist {
	var playlist model.Playlist
	result := r.DB.Preload("Owner").Preload("Details.Track.Album.Owner").Where("id = ?", playlistId).First(&playlist)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil
	}
	helper.CheckPanic(result.Error)

	return &playlist
}

func (r *PlaylistRepositoryImpl) AddTrack(detail model.PlaylistDetail) {
	result := r.DB.Create(&detail)
	helper.CheckPanic(result.Error)
}

func (r *PlaylistRepositoryImpl) Delete(playlistId uint) {
	r.DB.Delete(&model.Playlist{}, playlistId)
}

func (r *PlaylistRepositoryImpl) DeleteTrack(playlistId uint, trackId uint) {
	r.DB.Where("playlist_id = ? AND track_id = ?", playlistId, trackId).Delete(&model.PlaylistDetail{})
}

func (r *PlaylistRepositoryImpl) GetArtistFeaturedPlaylists(userId uint) []model.Playlist {
	var playlists []model.Playlist
	r.DB.Joins("JOIN (SELECT DISTINCT pd.playlist_id AS playlist_id FROM albums al JOIN tracks tr ON tr.album_id = al.id JOIN playlist_details pd ON pd.track_id = tr.id WHERE al.owner_id = ?) s ON playlists.id = s.playlist_id", userId).
		Limit(5).
		Find(&playlists)

	return playlists
}
