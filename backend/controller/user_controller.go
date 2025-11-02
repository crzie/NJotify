package controller

import (
	"fmt"
	"math/rand"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/data/response"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/service"
	"github.com/gin-gonic/gin"
)

type UserController struct {
	userService     service.UserService
	emailService    service.EmailService
	trackService    service.TrackService
	playlistService service.PlaylistService
	followService   service.FollowService
	albumService    service.AlbumService
	redisService    service.RedisService
}

func NewUserController(userService service.UserService, emailService service.EmailService, trackService service.TrackService, playlistService service.PlaylistService, followService service.FollowService, albumService service.AlbumService, redisService service.RedisService) *UserController {
	return &UserController{
		userService,
		emailService,
		trackService,
		playlistService,
		followService,
		albumService,
		redisService,
	}
}

func (c *UserController) Create(ctx *gin.Context) {
	registerRequest := request.RegisterRequest{}
	err := ctx.ShouldBindJSON(&registerRequest)
	helper.CheckPanic(err)

	if user := c.userService.GetByEmail(registerRequest.Email, false); user != nil {
		c.userService.Delete(user)
	}

	if validPassword := c.userService.VerifyPassword(registerRequest.Password); !validPassword {
		helper.ReturnJSON(ctx, http.StatusBadRequest, "Invalid Password", nil)
		return
	}

	tokenString := c.userService.Create(registerRequest)

	emailRequest := request.EmailRequest{
		ToEmail: registerRequest.Email,
		Subject: "NJotify Account Activation",
		ContentHTML: fmt.Sprintf(`
			<h2>Hello %s,<br><br></h2>
			You can activate your NJotify account by clicking this <a href="http://localhost:5173/activate/%s">link</a>.
		`, registerRequest.Username, *tokenString),
	}

	c.emailService.Send(emailRequest)

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) Activate(ctx *gin.Context) {
	activateRequest := request.ActivateRequest{}
	err := ctx.ShouldBindJSON(&activateRequest)
	helper.CheckPanic(err)

	c.userService.Activate(activateRequest)

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) ValidateUnique(ctx *gin.Context) {
	validateUniqueRequest := request.ValidateUniqueRequest{}
	err := ctx.ShouldBindJSON(&validateUniqueRequest)
	helper.CheckPanic(err)

	// check if email used by activated user (non-activated email will be deleted)
	// for username, check if activated/inactivated
	user := c.userService.GetByEmail(validateUniqueRequest.Email, true)
	user2 := c.userService.GetByUsername(validateUniqueRequest.Username, true)
	user3 := c.userService.GetByUsername(validateUniqueRequest.Username, false)

	var data string

	if user != nil {
		data = "email"
	} else if user2 != nil || user3 != nil {
		data = "username"
	} else {
		data = "unique"
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", data)
}

func (c *UserController) Authenticate(ctx *gin.Context) {
	loginRequest := request.LoginRequest{}
	err := ctx.ShouldBindJSON(&loginRequest)
	helper.CheckPanic(err)

	tokenString := c.userService.Authenticate(loginRequest)

	// Invalid Credentials
	if tokenString == nil {
		helper.ReturnJSON(ctx, http.StatusBadRequest, "Bad Request", "Invalid Credentials")
		return
	}

	// Success
	ctx.SetCookie("auth", *tokenString, int(time.Until(time.Now().AddDate(5, 0, 0))), "", "", false, true)

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) GetAuth(ctx *gin.Context) {
	cookie, err := ctx.Cookie("auth")

	if err != nil {
		helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
		return
	}

	userId := c.userService.GetUserIdFromToken(cookie)

	var userResponse response.UserResponse
	err = c.redisService.GetData("user_by_id:"+strconv.FormatUint(uint64(userId), 10), &userResponse)

	if err != nil {
		user := c.userService.GetAuth(cookie)

		userResponse = response.UserResponse{
			Id:                   user.ID,
			Username:             user.Username,
			Email:                user.Email,
			Gender:               user.Gender,
			DOB:                  user.DOB,
			Country:              user.Country,
			IsArtist:             user.IsArtist,
			ImagePath:            user.ImagePath,
			BannerPath:           user.BannerPath,
			AboutMe:              user.AboutMe,
			ArtistNotification:   user.ArtistNotification,
			FollowerNotification: user.FollowerNotification,
		}

		err = c.redisService.SetData("user_by_id:"+strconv.FormatUint(uint64(user.ID), 10), userResponse, time.Hour)
		if err != nil {
			fmt.Println(err)
		}
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", userResponse)
}

func (c *UserController) ForgotPassword(ctx *gin.Context) {
	forgetPasswordRequest := request.ForgotPasswordRequest{}
	err := ctx.ShouldBindJSON(&forgetPasswordRequest)
	helper.CheckPanic(err)

	user := c.userService.GetByEmail(forgetPasswordRequest.Email, true)
	if user == nil {
		helper.ReturnJSON(ctx, http.StatusBadRequest, "Bad Request", "Invalid Account")
		return
	}

	tokenString := c.userService.CreateForgetPasswordToken(user.ID)
	emailRequest := request.EmailRequest{
		ToEmail: user.Email,
		Subject: "NJotify Reset Password",
		ContentHTML: fmt.Sprintf(`
			<h2>Hello %s,<br><br></h2>
			Here's your password reset <a href="http://localhost:5173/reset-password/%s">link</a>.<br>
			DO NOT GIVE THIS LINK TO ANYONE!
		`, user.Username, *tokenString),
	}

	c.emailService.Send(emailRequest)

	helper.ReturnJSON(ctx, http.StatusOK, "OK", "success")
}

func (c *UserController) GetByToken(ctx *gin.Context) {
	activateRequest := request.ActivateRequest{}
	err := ctx.ShouldBindJSON(&activateRequest)
	helper.CheckPanic(err)

	user := c.userService.GetByToken(activateRequest.TokenString)
	if user == nil {
		helper.ReturnJSON(ctx, http.StatusBadRequest, "Bad Request", nil)
		return
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", response.UserResponse{
		Id:       user.ID,
		Username: user.Username,
		Email:    user.Email,
	})
}

func (c *UserController) ChangePassword(ctx *gin.Context) {
	changePasswordRequest := request.ChangePasswordRequest{}
	err := ctx.ShouldBindJSON(&changePasswordRequest)
	helper.CheckPanic(err)

	err = c.userService.ChangePassword(changePasswordRequest)
	if err != nil {
		var message string
		if err.Error() == "same password" {
			message = "Password cannot be the same as last password"
		} else if err.Error() == "expired/invalid token" {
			message = "Invalid/Expired Token"
		} else if err.Error() == "invalid password" {
			message = "Invalid Password"
		} else {
			message = "Unexpected Error"
		}

		helper.ReturnJSON(ctx, http.StatusBadRequest, "Bad Request", message)
		return
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", "Change Password Success")
}

func (c *UserController) Logout(ctx *gin.Context) {
	ctx.SetCookie("auth", "", -1, "", "", false, true)
}

func (c *UserController) EditProfile(ctx *gin.Context) {
	editProfileRequest := request.EditProfileRequest{}
	err := ctx.ShouldBindJSON(&editProfileRequest)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	userId := c.userService.GetUserIdFromToken(cookie)
	err = c.userService.EditProfile(editProfileRequest, cookie)
	helper.CheckPanic(err)

	err = c.redisService.ClearKey("user_by_id:" + strconv.FormatUint(uint64(userId), 10))
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) GetVerified(ctx *gin.Context) {
	getVerifiedRequest := request.GetVerifiedRequest{}
	err := ctx.ShouldBind(&getVerifiedRequest)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)
	userId := c.userService.GetUserIdFromToken(cookie)

	path := helper.SaveFileGetPath(ctx, getVerifiedRequest.Image)

	err = c.userService.GetVerified(getVerifiedRequest.About, path, cookie)
	helper.CheckPanic(err)

	// caches
	err = c.redisService.ClearKey("verification_request")
	if err != nil {
		fmt.Println(err)
	}
	err = c.redisService.ClearKey("user_by_id:" + strconv.FormatUint(uint64(userId), 10))
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) EditNotificationSettings(ctx *gin.Context) {
	editNotificationSettingsRequest := request.EditNotificationSettingsRequest{}
	err := ctx.ShouldBind(&editNotificationSettingsRequest)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)
	userId := c.userService.GetUserIdFromToken(cookie)

	err = c.userService.EditNotificationSettings(editNotificationSettingsRequest, cookie)
	helper.CheckPanic(err)

	err = c.redisService.ClearKey("user_by_id:" + strconv.FormatUint(uint64(userId), 10))
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) GetVerificationRequests(ctx *gin.Context) {
	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	user := c.userService.GetAuth(cookie)
	if user == nil || user.Email != os.Getenv("ADMIN_EMAIL") {
		helper.ReturnJSON(ctx, http.StatusUnauthorized, "Unauthorized", nil)
		return
	}

	var responses []response.UserResponse
	err = c.redisService.GetData("verification_request", &responses)

	if err != nil {
		requests := c.userService.GetVerificationRequests()
		for _, req := range requests {
			responses = append(responses, response.UserResponse{
				Id:         req.ID,
				Username:   req.Username,
				BannerPath: req.BannerPath,
				AboutMe:    req.AboutMe,
			})
		}

		err = c.redisService.SetData("verification_request", responses, time.Hour)
		if err != nil {
			fmt.Println(err)
		}
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", responses)
}

func (c *UserController) AcceptVerificationRequest(ctx *gin.Context) {
	request := request.DecideVerificationRequest{}
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	user := c.userService.GetAuth(cookie)
	if user == nil || user.Email != os.Getenv("ADMIN_EMAIL") {
		helper.ReturnJSON(ctx, http.StatusUnauthorized, "Unauthorized", nil)
		return
	}

	c.userService.AcceptVerificationRequest(request.UserId)

	acceptedUser := c.userService.GetById(request.UserId)

	err = c.redisService.ClearKey("verification_request")
	if err != nil {
		fmt.Println(err)
	}
	err = c.redisService.ClearKey("user_by_id:" + strconv.FormatUint(uint64(request.UserId), 10))
	if err != nil {
		fmt.Println(err)
	}
	err = c.redisService.ClearKey("user_by_username:" + acceptedUser.Username)
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) RejectVerificationRequest(ctx *gin.Context) {
	request := request.DecideVerificationRequest{}
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	user := c.userService.GetAuth(cookie)
	if user == nil || user.Email != os.Getenv("ADMIN_EMAIL") {
		helper.ReturnJSON(ctx, http.StatusUnauthorized, "Unauthorized", nil)
		return
	}

	c.userService.RejectVerificationRequest(request.UserId)

	err = c.redisService.ClearKey("verification_request")
	if err != nil {
		fmt.Println(err)
	}
	err = c.redisService.ClearKey("user_by_id:" + strconv.FormatUint(uint64(request.UserId), 10))
	if err != nil {
		fmt.Println(err)
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) GetProfileByUsername(ctx *gin.Context) {
	username := ctx.Param("username")

	var userResponse response.UserResponse
	err := c.redisService.GetData("user_by_username:"+username, &userResponse)

	if err != nil {
		user := c.userService.GetByUsername(username, true)

		if user == nil {
			helper.ReturnJSON(ctx, http.StatusNotFound, "User not found", nil)
			return
		}

		userResponse = response.UserResponse{
			Id:        user.ID,
			Username:  user.Username,
			ImagePath: user.ImagePath,
			IsArtist:  user.IsArtist,
		}

		err = c.redisService.SetData("user_by_username:"+username, userResponse, time.Hour)
		if err != nil {
			fmt.Println(err)
		}
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", userResponse)
}

func (c *UserController) GetArtistDetails(ctx *gin.Context) {
	username := ctx.Param("username")

	var detailResponse response.ArtistDetailsResponse
	err := c.redisService.GetData("artist_detail_by_username:"+username, &detailResponse)

	if err != nil {
		user := c.userService.GetByUsername(username, true)
		topTracks := c.trackService.GetTopTracksByUserId(user.ID, 5)
		featuredPlaylists := c.playlistService.GetArtistFeaturesPlaylists(user.ID)

		detailResponse := response.ArtistDetailsResponse{
			Albums:            []response.AlbumResponse{},
			PopularTracks:     []response.TrackResponse{},
			FeaturedPlaylists: []response.PlaylistResponse{},
		}

		for _, album := range user.Albums {
			albumResponse := response.AlbumResponse{
				Id:        album.ID,
				Name:      album.Name,
				ImagePath: album.ImagePath,
				CreatedAt: album.CreatedAt,
				Tracks:    []response.TrackResponse{},
			}

			for _, track := range album.Tracks {
				albumResponse.Tracks = append(albumResponse.Tracks, response.TrackResponse{
					Id: track.ID,
				})
			}

			detailResponse.Albums = append(detailResponse.Albums, albumResponse)
		}

		for _, track := range topTracks {
			detailResponse.PopularTracks = append(detailResponse.PopularTracks, response.TrackResponse{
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
						Username:   track.Album.Owner.Username,
						BannerPath: track.Album.Owner.BannerPath,
						AboutMe:    track.Album.Owner.AboutMe,
					},
				},
			})
		}

		for _, playlist := range featuredPlaylists {
			detailResponse.FeaturedPlaylists = append(detailResponse.FeaturedPlaylists, response.PlaylistResponse{
				Id:          playlist.ID,
				Name:        playlist.Name,
				Description: playlist.Description,
			})
		}

		err = c.redisService.SetData("artist_detail_by_username:"+username, detailResponse, time.Minute*10)
		if err != nil {
			fmt.Println(err)
		}
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", detailResponse)
}

func (c *UserController) GetProfileDetails(ctx *gin.Context) {
	username := ctx.Param("username")

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	user := c.userService.GetByUsername(username, true)

	detailResponse := response.ProfileDetailResponse{
		Playlists:  []response.PlaylistResponse{},
		Followers:  []response.UserResponse{},
		Followings: []response.UserResponse{},
	}

	err = c.redisService.GetData("profile_detail_by_username:"+username, &detailResponse)

	if err != nil {
		followings := c.followService.GetAllFollowings(user.ID)

		for _, playlist := range user.Playlists {
			detailResponse.Playlists = append(detailResponse.Playlists, response.PlaylistResponse{
				Id:   playlist.ID,
				Name: playlist.Name,
			})
		}

		for _, follow := range followings {
			detailResponse.Followings = append(detailResponse.Followings, response.UserResponse{
				Id:        follow.Following.ID,
				Username:  follow.Following.Username,
				ImagePath: follow.Following.ImagePath,
			})
		}

		err = c.redisService.SetData("profile_detail_by_username:"+username, detailResponse, time.Hour)
		if err != nil {
			fmt.Println(err)
		}
	}

	followers := c.followService.GetAllFollowers(user.ID)
	mutuals := c.followService.GetMutuals(cookie, user.ID)

	for _, follow := range followers {
		detailResponse.Followers = append(detailResponse.Followers, response.UserResponse{
			Id:        follow.Follower.ID,
			Username:  follow.Follower.Username,
			ImagePath: follow.Follower.ImagePath,
		})
	}

	detailResponse.Mutuals = mutuals

	helper.ReturnJSON(ctx, http.StatusOK, "OK", detailResponse)
}

func (c *UserController) ChangeProfileImage(ctx *gin.Context) {
	request := request.ChangeProfileImageRequest{}
	err := ctx.ShouldBind(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

	path := helper.SaveFileGetPath(ctx, request.Image)

	err = c.userService.ChangeImage(cookie, path)
	helper.CheckPanic(err)

	// redis clear own cache, followers, tracks, playlists and albums cache
	user := c.userService.GetAuth(cookie)
	followers := c.followService.GetAllFollowers(user.ID)
	albums := c.albumService.GetUserAlbums(cookie)
	playlists := c.playlistService.GetUserPlaylists(cookie)
	c.redisService.ClearKey("user_by_id:" + strconv.FormatUint(uint64(user.ID), 10))
	c.redisService.ClearKey("user_by_username:" + user.Username)
	for _, follow := range followers {
		username := c.userService.GetById(follow.Follower.ID).Username
		c.redisService.ClearKey("profile_detail_by_username:" + username)
	}
	for _, album := range albums {
		c.redisService.ClearKey("album_by_id:" + strconv.FormatUint(uint64(album.ID), 10))
		for _, track := range album.Tracks {
			c.redisService.ClearKey("track_by_id:" + strconv.FormatUint(uint64(track.ID), 10))
		}
	}
	for _, playlist := range playlists {
		c.redisService.ClearKey("playlist_by_id:" + strconv.FormatUint(uint64(playlist.ID), 10))
	}

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *UserController) HandleTrackChange(ctx *gin.Context) {
	userId := ctx.GetString("userId")
	var request request.TrackChangeRequest
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	var trackCount int
	err = c.redisService.GetData("track_count_by_user_id:"+userId, &trackCount)

	if err != nil {
		err := c.redisService.SetData("track_count_by_user_id:"+userId, 1, time.Hour*24)
		if err != nil {
			fmt.Println(err)
		}

		c.trackService.AddTrackListenCount(request.TrackId)
		helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
		return
	}

	// if key exists
	if trackCount+1 < 5 {
		err = c.redisService.SetData("track_count_by_user_id:"+userId, trackCount+1, time.Hour*24)
		if err != nil {
			fmt.Println(err)
		}

		c.trackService.AddTrackListenCount(request.TrackId)
		helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
	} else {
		err = c.redisService.SetData("track_count_by_user_id:"+userId, 5, time.Hour*24)
		if err != nil {
			fmt.Println(err)
		}

		// random advertisement
		adFiles, err := os.ReadDir("./advertisements")
		helper.CheckPanic(err)

		adAudioPath := filepath.Join("./advertisements", adFiles[rand.Intn(len(adFiles))].Name())

		helper.ReturnJSON(ctx, http.StatusOK, "OK", adAudioPath)
	}
}

func (c *UserController) FinishAd(ctx *gin.Context) {
	userId := ctx.GetString("userId")
	var request request.TrackChangeRequest
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	err = c.redisService.SetData("track_count_by_user_id:"+userId, 0, time.Hour*24)
	if err != nil {
		fmt.Println(err)
	}

	c.trackService.AddTrackListenCount(request.TrackId)
	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}
