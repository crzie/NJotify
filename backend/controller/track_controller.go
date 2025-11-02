package controller

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/crzie/tpa-backend/data/response"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/service"
	"github.com/gin-gonic/gin"
)

type TrackController struct {
	trackService service.TrackService
	redisService service.RedisService
}

func NewTrackController(trackService service.TrackService, redisService service.RedisService) *TrackController {
	return &TrackController{
		trackService,
		redisService,
	}
}

func (c *TrackController) GetTrack(ctx *gin.Context) {
	trackId, err := strconv.ParseUint(ctx.Param("trackId"), 10, 0)
	helper.CheckPanic(err)

	var trackResponse response.TrackResponse
	err = c.redisService.GetData("track_by_id:"+ctx.Param("trackId"), &trackResponse)

	if err != nil {
		track := c.trackService.GetById(uint(trackId))

		if track == nil {
			helper.ReturnJSON(ctx, http.StatusNotFound, "Track not Found", nil)
			return
		}

		trackResponse = response.TrackResponse{
			Id:          track.ID,
			Name:        track.Name,
			ListenCount: track.ListenCount,
			AudioPath:   track.AudioPath,
			Duration:    c.trackService.GetTrackDuration(track.AudioPath),
			Album: response.AlbumResponse{
				Id:        track.Album.ID,
				Name:      track.Album.Name,
				ImagePath: track.Album.ImagePath,
				Owner: response.UserResponse{
					Id:         track.Album.Owner.ID,
					Username:   track.Album.Owner.Username,
					ImagePath:  track.Album.Owner.ImagePath,
					BannerPath: track.Album.Owner.BannerPath,
					AboutMe:    track.Album.Owner.AboutMe,
				},
				Tracks: []response.TrackResponse{},
			},
		}

		for _, track := range track.Album.Tracks {
			trackResponse.Album.Tracks = append(trackResponse.Album.Tracks, response.TrackResponse{
				Id:       track.ID,
				Name:     track.Name,
				Duration: c.trackService.GetTrackDuration(track.AudioPath),
			})
		}

		popularTracks := c.trackService.GetTopTracksByUserId(trackResponse.Album.Owner.Id, 5)
		for _, track := range popularTracks {
			trackResponse.Album.Owner.PopularTracks = append(trackResponse.Album.Owner.PopularTracks, response.TrackResponse{
				Id:          track.ID,
				Name:        track.Name,
				ListenCount: track.ListenCount,
				Duration:    c.trackService.GetTrackDuration(track.AudioPath),
				Album: response.AlbumResponse{
					ImagePath: track.Album.ImagePath,
				},
			})
		}

		// cache track details, albums and owner
		err = c.redisService.SetData("track_by_id:"+ctx.Param("trackId"), trackResponse, time.Minute*10)
		if err != nil {
			fmt.Println(err)
		}
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", trackResponse)
}

// func PlayTracks(ctx *gin.Context) {
// get user

// req := request.CreateQueueRequest{}
// err := ctx.ShouldBindJSON(&req)
// helper.CheckPanic(err)

// err = c.Validate.Struct(req)
// helper.CheckPanic(err)

// // get tracks
// tracks := []response.APITrackResponse{}
// for _, trackId := range req.TrackIDs {
//     track := gettrackbyid
//     if track == nil {
//         json: track not found
//         return
//     }

//     // add to list of tracks
//     tracks = append(tracks, c.TrackToAPITrack(*track))
// }

// c.RedisService.SetData("queue:"+strconv.Itoa(int(user.ID)), tracks, time.Hour)
// }

// func GetTrackQueue(ctx *gin.Context) {
// get user

// tracks := []response.APITrackResponse{}
// err := c.RedisService.GetData("queue:"+strconv.Itoa(int(user.ID)), &tracks)

// if err != nil {
//     emptyQueue := make([]response.APITrackResponse{}, 0)
//     json: OK, data: emptyQueue
// }

// json: tracks
// }
