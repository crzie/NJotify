package model

import "gorm.io/gorm"

type Track struct {
	gorm.Model
	Name        string `gorm:"type:varchar(255);not null"`
	ListenCount int    `gorm:"not null"`
	AudioPath   string `gorm:"type:varchar(255);not null"`
	AlbumID     uint
	Album       Album `gorm:"foreignKey:AlbumID"`
}
