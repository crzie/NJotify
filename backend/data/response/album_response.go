package response

import "time"

type AlbumResponse struct {
	Id        uint            `json:"id"`
	Name      string          `json:"name"`
	ImagePath string          `json:"imagePath"`
	Owner     UserResponse    `json:"owner"`
	Tracks    []TrackResponse `json:"tracks"`
	CreatedAt time.Time       `json:"createdAt"`
}
