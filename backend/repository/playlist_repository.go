package repository

import "github.com/crzie/tpa-backend/model"

type PlaylistRepository interface {
	Save(playlist model.Playlist)
    GetAll() []model.Playlist
	GetPlaylistsByUserId(userId uint) []model.Playlist
	GetById(playlistId uint) *model.Playlist
	AddTrack(detail model.PlaylistDetail)
	Delete(playlistId uint)
	DeleteTrack(playlistId uint, trackId uint)
	GetArtistFeaturedPlaylists(userId uint) []model.Playlist
}
