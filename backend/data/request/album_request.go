package request

import "mime/multipart"

type CreateAlbumRequest struct {
	AlbumImage     *multipart.FileHeader `form:"albumImage"`
	AlbumImagePath string
	AlbumName      string                  `form:"albumName"`
	TrackNames     []string                `form:"trackName"`
	AudioFiles     []*multipart.FileHeader `form:"audioFile"`
	AudioPaths     []string
}
