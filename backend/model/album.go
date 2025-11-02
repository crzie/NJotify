package model

import "gorm.io/gorm"

type Album struct {
	gorm.Model
	Name      string `gorm:"type:varchar(255);not null"`
	ImagePath string `gorm:"type:varchar(255);not null"`
	OwnerID   uint
	Owner     User    `gorm:"foreignKey:OwnerID"`
	Tracks    []Track `gorm:"foreignKey:AlbumID"`
}
