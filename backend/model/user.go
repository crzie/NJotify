package model

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	gorm.Model
	Username             string     `gorm:"type:varchar(255);not null"`
	Email                string     `gorm:"type:varchar(255);not null"`
	Password             string     `gorm:"type:varchar(255);not null"`
	IsActivated          bool       `gorm:"not null"`
	Gender               *string    `gorm:"type:varchar(255)"`
	DOB                  *time.Time `gorm:"type:date"`
	Country              *string    `gorm:"type:varchar(50)"`
	IsArtist             bool       `gorm:"not null"`
	ImagePath            *string    `gorm:"type:varchar(255)"`
	BannerPath           *string    `gorm:"type:varchar(255)"`
	AboutMe              *string    `gorm:"type:varchar(1000)"`
	ArtistNotification   string     `gorm:"type:varchar(20);not null"`
	FollowerNotification string     `gorm:"type:varchar(20);not null"`
	Albums               []Album    `gorm:"foreignKey:OwnerID"`
	Playlists            []Playlist `gorm:"foreignKey:OwnerID"`
}
