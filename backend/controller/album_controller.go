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

type AlbumController struct {
	albumService service.AlbumService
	userService  service.UserService
	trackService service.TrackService
	redisService service.RedisService
}

func NewAlbumController(albumService service.AlbumService, userService service.UserService, trackService service.TrackService, redisService service.RedisService) *AlbumController {
	return &AlbumController{
		albumService,
		userService,
		trackService,
		redisService,
	}
}

func (c *AlbumController) Create(ctx *gin.Context) {
	request := request.CreateAlbumRequest{}
	err := ctx.ShouldBind(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	// save album image
	request.AlbumImagePath = helper.SaveFileGetPath(ctx, request.AlbumImage)

	// save track audio
	for _, audioFile := range request.AudioFiles {
		request.AudioPaths = append(request.AudioPaths, helper.SaveFileGetPath(ctx, audioFile))
	}

	c.albumService.Create(request, cookie)

    user := c.userService.GetByToken(cookie)
    // clear all cache of user albums
    for _, album := range c.albumService.GetUserAlbums(cookie) {
        err = c.redisService.ClearKey("album_by_id:"+strconv.FormatUint(uint64(album.ID), 10))
        if err != nil {
            fmt.Println(err)
        }
    }
    err = c.redisService.ClearKey("artist_detail_by_username:"+user.Username)
    if err != nil {
        fmt.Println(err)
    }
    

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *AlbumController) GetUserAlbums(ctx *gin.Context) {
	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	albums := c.albumService.GetUserAlbums(cookie)

	var responses []response.AlbumResponse
	for _, album := range albums {
		albumResponse := response.AlbumResponse{
			Id:        album.ID,
			Name:      album.Name,
			ImagePath: album.ImagePath,
			Owner: response.UserResponse{
				// FUTURE: ADD MORE ATTRIBUTE IF NEED
				Username: album.Owner.Username,
			},
			CreatedAt: album.CreatedAt,
		}

		for _, track := range album.Tracks {
			albumResponse.Tracks = append(albumResponse.Tracks, response.TrackResponse{
				Id:          track.ID,
				Name:        track.Name,
				ListenCount: track.ListenCount,
				AudioPath:   track.AudioPath,
			})
		}

		responses = append(responses, albumResponse)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", responses)
}

func (c *AlbumController) GetAlbum(ctx *gin.Context) {
	albumId, err := strconv.ParseUint(ctx.Param("albumId"), 10, 0)
	helper.CheckPanic(err)

    var albumResponse response.AlbumResponse
    err = c.redisService.GetData("album_by_id:"+ctx.Param("albumId"), &albumResponse)

    if err != nil {
        album := c.albumService.GetById(uint(albumId))

        if album == nil {
            helper.ReturnJSON(ctx, http.StatusNotFound, "Album Not Found", nil)
            return
        }
    
        albumResponse = response.AlbumResponse{
            Id:        album.ID,
            Name:      album.Name,
            ImagePath: album.ImagePath,
            Owner: response.UserResponse{
                // FUTURE: ADD MORE ATTRIBUTE IF NEED
                Username:  album.Owner.Username,
                ImagePath: album.Owner.ImagePath,
                Albums:    []response.AlbumResponse{},
            },
            CreatedAt: album.CreatedAt,
            Tracks:    []response.TrackResponse{},
        }
    
        for _, track := range album.Tracks {
            albumResponse.Tracks = append(albumResponse.Tracks, response.TrackResponse{
                Id:          track.ID,
                Name:        track.Name,
                ListenCount: track.ListenCount,
                AudioPath:   track.AudioPath,
                Duration:    c.trackService.GetTrackDuration(track.AudioPath),
                Album: response.AlbumResponse{
                    ImagePath: album.ImagePath,
                    Owner: response.UserResponse{
                        Username:   album.Owner.Username,
                        BannerPath: album.Owner.BannerPath,
                        AboutMe:    album.Owner.AboutMe,
                    },
                },
            })
        }
    
        for _, album := range album.Owner.Albums {
            albumResponse.Owner.Albums = append(albumResponse.Owner.Albums, response.AlbumResponse{
                Id:        album.ID,
                Name:      album.Name,
                ImagePath: album.ImagePath,
                CreatedAt: album.CreatedAt,
            })
        }

        // cache album details, track list
        err = c.redisService.SetData("album_by_id:"+ctx.Param("albumId"), albumResponse, time.Minute * 10)
        if err != nil {
            fmt.Println(err)
        }
    }

	helper.ReturnJSON(ctx, http.StatusOK, "OK", albumResponse)
}
