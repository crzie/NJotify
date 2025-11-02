package main

import (
	"net/http"

	"github.com/crzie/tpa-backend/controller"
	"github.com/crzie/tpa-backend/database"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"github.com/crzie/tpa-backend/repository"
	"github.com/crzie/tpa-backend/service"
	"github.com/go-playground/validator/v10"
	"github.com/joho/godotenv"
	"github.com/rs/cors"
)

func main() {
	// env
	err := godotenv.Load()
	helper.CheckPanic(err)

	// database
	db := database.ConnectionDatabase()
	db.AutoMigrate(
		&model.User{},
		&model.Playlist{},
		&model.PlaylistDetail{},
		&model.Album{},
		&model.Track{},
		&model.Follow{},
	)

	validator := validator.New()

	// repository
	userRepo := repository.NewUserRepositoryImpl(db)
	playlistRepo := repository.NewPlaylistRepositoryImpl(db)
	albumRepo := repository.NewAlbumRepositoryImpl(db)
	trackRepo := repository.NewTrackRepositoryImpl(db)
	followRepo := repository.NewFollowRepositoryImpl(db)

	// service
	redisService := service.NewRedisServiceImpl()
	userService := service.NewUserServiceImpl(userRepo, redisService, validator)
	emailService := service.NewEmailServiceImpl(validator)
	playlistService := service.NewPlaylistServiceImpl(playlistRepo, validator)
	albumService := service.NewAlbumServiceImpl(albumRepo, validator)
	trackService := service.NewTrackServiceImpl(trackRepo)
	followService := service.NewFollowServiceImpl(followRepo)

	// controller
	userController := controller.NewUserController(userService, emailService, trackService, playlistService, followService, albumService, redisService)
	playlistController := controller.NewPlaylistController(playlistService, userService, trackService, redisService)
	albumController := controller.NewAlbumController(albumService, userService, trackService, redisService)
	trackController := controller.NewTrackController(trackService, redisService)
	followController := controller.NewFollowController(followService, userService, redisService)
    searchController := controller.NewSearchController(userService, trackService, albumService, playlistService)

	routes := NewRouter(
		userController,
		playlistController,
		albumController,
		trackController,
		followController,
        searchController,
	)

	corsHandler := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE"},
		AllowedHeaders:   []string{"Content-Type", "Authorization"},
		AllowCredentials: true,
	}).Handler(routes)

	server := &http.Server{
		Addr:    ":8888",
		Handler: corsHandler,
	}

	err = server.ListenAndServe()
	helper.CheckPanic(err)
}
