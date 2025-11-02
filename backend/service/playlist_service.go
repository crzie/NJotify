package service

import (
	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/model"
)

type PlaylistService interface {
	Create(playlist request.CreatePlaylistRequest, tokenString string)
    GetAll() []model.Playlist
	GetUserPlaylists(tokenString string) []model.Playlist
	GetById(playlistId uint) *model.Playlist
	AddTrackToPlaylist(request request.PlaylistTrackRequest, tokenString string) error
    Delete(playlistId uint, tokenString string) error
    DeleteTrack(request request.PlaylistTrackRequest, tokenString string) error
    GetArtistFeaturesPlaylists(userId uint) []model.Playlist
}
