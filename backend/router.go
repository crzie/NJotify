package main

import (
	"github.com/crzie/tpa-backend/controller"
	"github.com/crzie/tpa-backend/middleware"
	"github.com/gin-gonic/gin"
)

func NewRouter(
	userController *controller.UserController,
	playlistController *controller.PlaylistController,
	albumController *controller.AlbumController,
	trackController *controller.TrackController,
	followController *controller.FollowController,
	searchController *controller.SearchController,
) *gin.Engine {
	router := gin.Default()

	router.GET("/ping", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"message": "pong",
		})
	})

	router.Static("/storage", "./storage")
	router.Static("/advertisements", "./advertisements")

	router.POST("/register", userController.Create)
	router.POST("/activate", userController.Activate)
	router.POST("/validate-unique", userController.ValidateUnique)
	router.POST("/login", userController.Authenticate)
	router.GET("/get-auth", userController.GetAuth)
	router.POST("/forgot-password", userController.ForgotPassword)
	router.POST("/get-user-by-token", userController.GetByToken)
	router.POST("/change-password", userController.ChangePassword)
	router.GET("/logout", middleware.RequireAuth, userController.Logout)
	router.POST("/edit-profile", middleware.RequireAuth, userController.EditProfile)
	router.POST("/get-verified", middleware.RequireAuth, userController.GetVerified)
	router.POST("/edit-notification-settings", middleware.RequireAuth, userController.EditNotificationSettings)
	router.GET("/get-verification-requests", middleware.RequireAuth, userController.GetVerificationRequests)
	router.POST("/accept-verification", middleware.RequireAuth, userController.AcceptVerificationRequest)
	router.POST("/reject-verification", middleware.RequireAuth, userController.RejectVerificationRequest)
	router.GET("/get-profile-by-username/:username", middleware.RequireAuth, userController.GetProfileByUsername)
	router.GET("/get-artist-details/:username", middleware.RequireAuth, userController.GetArtistDetails)
	router.GET("/get-profile-details/:username", middleware.RequireAuth, userController.GetProfileDetails)
	router.POST("/change-user-profile-image", middleware.RequireAuth, userController.ChangeProfileImage)
	router.POST("/handle-track-change", middleware.RequireAuth, userController.HandleTrackChange)
	router.POST("/finish-ad", middleware.RequireAuth, userController.FinishAd)

	router.POST("/create-playlist", middleware.RequireAuth, playlistController.Create)
	router.GET("/get-user-playlists", middleware.RequireAuth, playlistController.GetUserPlaylists)
	router.GET("/get-playlist/:playlistId", middleware.RequireAuth, playlistController.GetPlaylist)
	router.POST("/add-track-to-playlist", middleware.RequireAuth, playlistController.AddTrackToPlaylist)
	router.POST("/delete-playlist", middleware.RequireAuth, playlistController.DeletePlaylist)
	router.POST("/delete-track-from-playlist", middleware.RequireAuth, playlistController.DeleteTrackFromPlaylist)

	router.POST("/create-album", middleware.RequireAuth, albumController.Create)
	router.GET("/get-user-albums", middleware.RequireAuth, albumController.GetUserAlbums)
	router.GET("/get-album/:albumId", middleware.RequireAuth, albumController.GetAlbum)

	router.GET("/get-track/:trackId", middleware.RequireAuth, trackController.GetTrack)

	router.POST("/follow", middleware.RequireAuth, followController.Follow)
	router.POST("/unfollow", middleware.RequireAuth, followController.Unfollow)
	router.GET("get-followers/:userId", middleware.RequireAuth, followController.GetFollowers)
	router.GET("get-followings/:userId", middleware.RequireAuth, followController.GetFollowings)

	router.GET("search", middleware.RequireAuth, searchController.Search)

	return router
}
