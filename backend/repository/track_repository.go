package repository

import "github.com/crzie/tpa-backend/model"

type TrackRepository interface {
    GetAll() []model.Track
	GetById(trackId uint) *model.Track
    GetTopTracksByUserId(userId uint, number int) []model.Track
    GetTopTracksByAlbumId(albumId uint, number int) []model.Track
    GetTopTracksByPlaylistId(playlistId uint, number int) []model.Track
    AddTrackListenCount(trackId uint)
}