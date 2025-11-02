package controller

import (
	"net/http"
	"sort"
	"strings"

	"github.com/crzie/tpa-backend/data/response"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"github.com/crzie/tpa-backend/service"
	"github.com/gin-gonic/gin"
)

type SearchController struct {
	userService     service.UserService
	trackService    service.TrackService
	albumService    service.AlbumService
	playlistService service.PlaylistService
}

type SearchResult struct {
	Data     interface{}
	Distance int
	Includes bool
}

func NewSearchController(userService service.UserService, trackService service.TrackService, albumService service.AlbumService, playlistService service.PlaylistService) *SearchController {
	return &SearchController{
		userService,
		trackService,
		albumService,
		playlistService,
	}
}

func (c *SearchController) sortResult(searchResult *[]SearchResult) {
	sort.Slice(*searchResult, func(i int, j int) bool {
		left := (*searchResult)[i]
		right := (*searchResult)[j]

		// includes selalu pertama
		if left.Includes {
			return true
		} else if right.Includes {
			// pertama ga includes, tapi yang kedua includes (posisi salah)
			return false
		}

		// distance yang lebih kecil muncul lebih awal
		return left.Distance < right.Distance
	})
}

func (c *SearchController) Search(ctx *gin.Context) {
	keyword := ctx.Query("keyword")
	keyword = strings.ToLower(keyword)

	tracks := c.trackService.GetAll()
	artists := c.userService.GetAllArtists()
	albums := c.albumService.GetAll()
	playlists := c.playlistService.GetAll()

	var tracksResult []SearchResult
	var artistsResult []SearchResult
	var albumsResult []SearchResult
	var playlistsResult []SearchResult

	const distanceThreshold = 12

	// calculate distances
	for _, track := range tracks {
		name := strings.ToLower(track.Name)
		distance := helper.DamerauLevenshteinDistance(keyword, name)
		includes := strings.Contains(name, keyword)

		if includes || distance < distanceThreshold {
			tracksResult = append(tracksResult, SearchResult{
				Data:     track,
				Distance: distance,
				Includes: includes,
			})
		}
	}

	for _, artist := range artists {
		name := strings.ToLower(artist.Username)
		distance := helper.DamerauLevenshteinDistance(keyword, name)
		includes := strings.Contains(name, keyword)

		if includes || distance < distanceThreshold {
			artistsResult = append(artistsResult, SearchResult{
				Data:     artist,
				Distance: distance,
				Includes: includes,
			})
		}
	}

	for _, album := range albums {
		name := strings.ToLower(album.Name)
		distance := helper.DamerauLevenshteinDistance(keyword, name)
		includes := strings.Contains(name, keyword)

		if includes || distance < distanceThreshold {
			albumsResult = append(albumsResult, SearchResult{
				Data:     album,
				Distance: distance,
				Includes: includes,
			})
		}
	}

	for _, playlist := range playlists {
		name := strings.ToLower(playlist.Name)
		distance := helper.DamerauLevenshteinDistance(keyword, name)
		includes := strings.Contains(name, keyword)

		if includes || distance < distanceThreshold {
			playlistsResult = append(playlistsResult, SearchResult{
				Data:     playlist,
				Distance: distance,
				Includes: includes,
			})
		}
	}

	// sort all
	c.sortResult(&tracksResult)
	c.sortResult(&artistsResult)
	c.sortResult(&albumsResult)
	c.sortResult(&playlistsResult)

	var topResult *SearchResult
	if len(tracksResult) > 0 {
		topResult = &tracksResult[0]
	} else if len(artistsResult) > 0 {
		topResult = &artistsResult[0]
	} else if len(albumsResult) > 0 {
		topResult = &albumsResult[0]
	} else if len(playlistsResult) > 0 {
		topResult = &playlistsResult[0]
	}

	if topResult == nil {
		// no top result == not result
		helper.ReturnJSON(ctx, http.StatusOK, "No results found", nil)
	}

	// if artist result exists and top result doesnt have include and
	// (artist has includes or top result distance is larger than the artist distance)
	if len(artistsResult) > 0 && !topResult.Includes && (artistsResult[0].Includes || (topResult.Distance > artistsResult[0].Distance)) {
		topResult = &artistsResult[0]
	}

	if len(albumsResult) > 0 && !topResult.Includes && (albumsResult[0].Includes || (topResult.Distance > albumsResult[0].Distance)) {
		topResult = &albumsResult[0]
	}

	if len(playlistsResult) > 0 && !topResult.Includes && (playlistsResult[0].Includes || (topResult.Distance > playlistsResult[0].Distance)) {
		topResult = &playlistsResult[0]
	}

	// create response
	searchResponse := response.SearchResponse{
		Tracks:    []response.TrackResponse{},
		Artists:   []response.UserResponse{},
		Albums:    []response.AlbumResponse{},
		Playlists: []response.PlaylistResponse{},
	}
	// top result and tracks section depends on the top result type
	switch result := topResult.Data.(type) {
	// top result is track
	case model.Track:
		trackAlbum := c.albumService.GetById(result.AlbumID)

		searchResponse.TopResult = response.TrackResponse{
			Id:   result.ID,
			Name: result.Name,
			Album: response.AlbumResponse{
				ImagePath: trackAlbum.ImagePath,
				Owner: response.UserResponse{
					Username: trackAlbum.Owner.Username,
				},
			},
		}
        searchResponse.TopResultType = "track"

		for _, result := range tracksResult[:helper.Min(len(tracksResult), 5)] {
			track := result.Data.(model.Track)
			album := c.albumService.GetById(track.AlbumID)
			searchResponse.Tracks = append(searchResponse.Tracks, response.TrackResponse{
				Id:       track.ID,
				Name:     track.Name,
				Duration: c.trackService.GetTrackDuration(track.AudioPath),
				Album: response.AlbumResponse{
					ImagePath: album.ImagePath,
					Owner: response.UserResponse{
						Username: album.Owner.Username,
					},
				},
			})
		}

	case model.User:
		searchResponse.TopResult = response.UserResponse{
			Id:        result.ID,
			Username:  result.Username,
			ImagePath: result.ImagePath,
		}
        searchResponse.TopResultType = "user"

		topTracks := c.trackService.GetTopTracksByUserId(result.ID, 5)
		for _, track := range topTracks {
			searchResponse.Tracks = append(searchResponse.Tracks, response.TrackResponse{
				Id:       track.ID,
				Name:     track.Name,
				Duration: c.trackService.GetTrackDuration(track.AudioPath),
				Album: response.AlbumResponse{
					ImagePath: track.Album.ImagePath,
					Owner: response.UserResponse{
						Username: track.Album.Owner.Username,
					},
				},
			})
		}

	case model.Album:
		owner := c.userService.GetById(result.OwnerID)
		searchResponse.TopResult = response.AlbumResponse{
			Id:        result.ID,
			Name:      result.Name,
			ImagePath: result.ImagePath,
			Owner: response.UserResponse{
				Username: owner.Username,
			},
		}
        searchResponse.TopResultType = "album"

		topTracks := c.trackService.GetTopTracksByAlbumId(result.ID, 5)
		for _, track := range topTracks {
			searchResponse.Tracks = append(searchResponse.Tracks, response.TrackResponse{
				Id:       track.ID,
				Name:     track.Name,
				Duration: c.trackService.GetTrackDuration(track.AudioPath),
				Album: response.AlbumResponse{
					ImagePath: track.Album.ImagePath,
					Owner: response.UserResponse{
						Username: track.Album.Owner.Username,
					},
				},
			})
		}

	case model.Playlist:
		owner := c.userService.GetById(result.OwnerID)
		searchResponse.TopResult = response.PlaylistResponse{
			Id:   result.ID,
			Name: result.Name,
			Owner: response.UserResponse{
				Username: owner.Username,
			},
		}
        searchResponse.TopResultType = "playlist"

		topTracks := c.trackService.GetTopTracksByPlaylistId(result.ID, 5)
		for _, track := range topTracks {
			searchResponse.Tracks = append(searchResponse.Tracks, response.TrackResponse{
				Id:       track.ID,
				Name:     track.Name,
				Duration: c.trackService.GetTrackDuration(track.AudioPath),
				Album: response.AlbumResponse{
					ImagePath: track.Album.ImagePath,
					Owner: response.UserResponse{
						Username: track.Album.Owner.Username,
					},
				},
			})
		}
	}

	// not depends on top result
	for _, result := range artistsResult[:helper.Min(len(artistsResult), 4)] {
		artist := result.Data.(model.User)
		searchResponse.Artists = append(searchResponse.Artists, response.UserResponse{
			Id:        artist.ID,
			Username:  artist.Username,
			ImagePath: artist.ImagePath,
		})
	}

	for _, result := range albumsResult[:helper.Min(len(albumsResult), 4)] {
		album := result.Data.(model.Album)
		owner := c.userService.GetById(album.OwnerID)
		searchResponse.Albums = append(searchResponse.Albums, response.AlbumResponse{
			Id:        album.ID,
			Name:      album.Name,
			ImagePath: album.ImagePath,
			CreatedAt: album.CreatedAt,
			Owner: response.UserResponse{
				Username: owner.Username,
			},
		})
	}

	for _, result := range playlistsResult[:helper.Min(len(playlistsResult), 4)] {
		playlist := result.Data.(model.Playlist)
		owner := c.userService.GetById(playlist.OwnerID)
		searchResponse.Playlists = append(searchResponse.Playlists, response.PlaylistResponse{
			Id:   playlist.ID,
			Name: playlist.Name,
			Owner: response.UserResponse{
				Username: owner.Username,
			},
		})
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", searchResponse)
}
