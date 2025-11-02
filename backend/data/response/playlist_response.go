package response

import "time"

type PlaylistResponse struct {
	Id          uint                     `json:"id"`
	Name        string                   `json:"name"`
	Description string                   `json:"description"`
	Owner       UserResponse             `json:"owner"`
	Details     []PlaylistDetailResponse `json:"details"`
}

type PlaylistDetailResponse struct {
	Track     TrackResponse `json:"track"`
	DateAdded time.Time     `json:"dateAdded"`
}
