package response

type SearchResponse struct {
	// track/artist/album/playlist
	TopResult     interface{}        `json:"topResult"`
	TopResultType string             `json:"topResultType"`
	Tracks        []TrackResponse    `json:"tracks"`
	Artists       []UserResponse     `json:"artists"`
	Albums        []AlbumResponse    `json:"albums"`
	Playlists     []PlaylistResponse `json:"playlists"`
}
