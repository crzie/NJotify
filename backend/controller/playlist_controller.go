package controller

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/data/response"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/service"
	"github.com/gin-gonic/gin"
)

type PlaylistController struct {
	playlistService service.PlaylistService
	userService     service.UserService
	trackService    service.TrackService
	redisService    service.RedisService
}

func NewPlaylistController(playlistService service.PlaylistService, userService service.UserService, trackService service.TrackService, redisService service.RedisService) *PlaylistController {
	return &PlaylistController{
		playlistService,
		userService,
		trackService,
		redisService,
	}
}

func (c *PlaylistController) Create(ctx *gin.Context) {
	createRequest := request.CreatePlaylistRequest{}
	err := ctx.ShouldBindJSON(&createRequest)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)
	user := c.userService.GetAuth(cookie)

	c.playlistService.Create(createRequest, cookie)

	err = c.redisService.ClearKey("profile_detail_by_username:" + user.Username)
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *PlaylistController) GetUserPlaylists(ctx *gin.Context) {
	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	playlists := c.playlistService.GetUserPlaylists(cookie)

	var responses []response.PlaylistResponse
	for _, playlist := range playlists {
		playlistResponse := response.PlaylistResponse{
			Id:          playlist.ID,
			Name:        playlist.Name,
			Description: playlist.Description,
			Owner: response.UserResponse{
				// FUTURE: ADD MORE ATTRIBUTE IF NEED
				Username: playlist.Owner.Username,
			},
			Details: []response.PlaylistDetailResponse{},
		}

		for _, detail := range playlist.Details {
			playlistResponse.Details = append(playlistResponse.Details, response.PlaylistDetailResponse{
				Track: response.TrackResponse{
					Id: detail.Track.ID,
				},
			})
		}

		responses = append(responses, playlistResponse)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", responses)
}

func (c *PlaylistController) GetPlaylist(ctx *gin.Context) {
	playlistId, err := strconv.ParseUint(ctx.Param("playlistId"), 10, 0)
	helper.CheckPanic(err)

	var playlistResponse response.PlaylistResponse
	err = c.redisService.GetData("playlist_by_id:"+ctx.Param("playlistId"), &playlistResponse)

	if err != nil {
		playlist := c.playlistService.GetById(uint(playlistId))

		if playlist == nil {
			helper.ReturnJSON(ctx, http.StatusNotFound, "Playlist not Found", nil)
			return
		}

		playlistResponse = response.PlaylistResponse{
			Id:          playlist.ID,
			Name:        playlist.Name,
			Description: playlist.Description,
			Owner: response.UserResponse{
				Id:        playlist.Owner.ID,
				Username:  playlist.Owner.Username,
				ImagePath: playlist.Owner.ImagePath,
			},
			Details: []response.PlaylistDetailResponse{},
		}

		for _, detail := range playlist.Details {
			playlistResponse.Details = append(playlistResponse.Details, response.PlaylistDetailResponse{
				Track: response.TrackResponse{
					Id:        detail.Track.ID,
					Name:      detail.Track.Name,
					Duration:  c.trackService.GetTrackDuration(detail.Track.AudioPath),
					AudioPath: detail.Track.AudioPath,
					Album: response.AlbumResponse{
						Name:      detail.Track.Album.Name,
						ImagePath: detail.Track.Album.ImagePath,
						Owner: response.UserResponse{
							Username:   detail.Track.Album.Owner.Username,
							BannerPath: detail.Track.Album.Owner.BannerPath,
							AboutMe:    detail.Track.Album.Owner.AboutMe,
						},
					},
				},
				DateAdded: detail.CreatedAt,
			})
		}

		// cache playlist details, track list
		err = c.redisService.SetData("playlist_by_id:"+ctx.Param("playlistId"), playlistResponse, time.Hour)
		if err != nil {
			fmt.Println(err)
		}
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", playlistResponse)
}

func (c *PlaylistController) AddTrackToPlaylist(ctx *gin.Context) {
	request := request.PlaylistTrackRequest{}
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	err = c.playlistService.AddTrackToPlaylist(request, cookie)

	if err != nil {
		helper.ReturnJSON(ctx, http.StatusUnauthorized, err.Error(), nil)
		return
	}

	err = c.redisService.ClearKey("playlist_by_id:" + strconv.FormatUint(uint64(request.PlaylistId), 10))
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *PlaylistController) DeletePlaylist(ctx *gin.Context) {
	request := request.DeletePlaylistRequest{}
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)
	user := c.userService.GetAuth(cookie)

	err = c.playlistService.Delete(request.PlaylistId, cookie)

	if err != nil {
		helper.ReturnJSON(ctx, http.StatusUnauthorized, err.Error(), nil)
		return
	}

	err = c.redisService.ClearKey("playlist_by_id:" + strconv.FormatUint(uint64(request.PlaylistId), 10))
	if err != nil {
		fmt.Println(err)
	}
	err = c.redisService.ClearKey("profile_detail_by_username:" + user.Username)
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *PlaylistController) DeleteTrackFromPlaylist(ctx *gin.Context) {
	request := request.PlaylistTrackRequest{}
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	err = c.playlistService.DeleteTrack(request, cookie)
	if err != nil {
		helper.ReturnJSON(ctx, http.StatusUnauthorized, err.Error(), nil)
		return
	}

	err = c.redisService.ClearKey("playlist_by_id:" + strconv.FormatUint(uint64(request.PlaylistId), 10))
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}
