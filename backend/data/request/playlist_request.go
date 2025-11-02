package request

type CreatePlaylistRequest struct {
	Title       string `validate:"required" json:"title"`
	Description string `validate:"required" json:"description"`
}

type PlaylistTrackRequest struct {
	PlaylistId uint `json:"playlistId"`
	TrackId    uint `json:"trackId"`
}

type DeletePlaylistRequest struct {
	PlaylistId uint `json:"playlistId"`
}
