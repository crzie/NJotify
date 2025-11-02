package response

import (
	"time"

	"github.com/crzie/tpa-backend/model"
)

type UserResponse struct {
	Id                   uint             `json:"id"`
	Username             string           `json:"username"`
	Email                string           `json:"email"`
	Gender               *string          `json:"gender"`
	DOB                  *time.Time       `json:"dob"`
	Country              *string          `json:"country"`
	IsArtist             bool             `json:"isArtist"`
	ImagePath            *string          `json:"imagePath"`
	BannerPath           *string          `json:"bannerPath"`
	AboutMe              *string          `json:"aboutMe"`
	ArtistNotification   string           `json:"artistNotification"`
	FollowerNotification string           `json:"followerNotification"`
	Albums               []AlbumResponse  `json:"albums"`
	Playlists            []model.Playlist `json:"playlists"`
	PopularTracks        []TrackResponse  `json:"popularTracks"`
}

type ArtistDetailsResponse struct {
	Albums            []AlbumResponse    `json:"albums"`
	PopularTracks     []TrackResponse    `json:"popularTracks"`
	FeaturedPlaylists []PlaylistResponse `json:"featuredPlaylists"`
}

type ProfileDetailResponse struct {
	Playlists  []PlaylistResponse `json:"playlists"`
	Followers  []UserResponse     `json:"followers"`
	Followings []UserResponse     `json:"followings"`
	Mutuals    []UserResponse     `json:"mutuals"`
}
