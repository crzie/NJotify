package service

import "github.com/crzie/tpa-backend/model"

type TrackService interface {
	GetAll() []model.Track
	GetTrackDuration(audioPath string) int
	GetById(trackId uint) *model.Track
	GetTopTracksByUserId(userId uint, number int) []model.Track
	GetTopTracksByAlbumId(albumId uint, number int) []model.Track
	GetTopTracksByPlaylistId(playlistId uint, number int) []model.Track
	AddTrackListenCount(trackId uint)
}
