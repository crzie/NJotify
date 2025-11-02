package model

import "gorm.io/gorm"

type Playlist struct {
	gorm.Model
	Name        string `gorm:"type:varchar(255);not null"`
	Description string `gorm:"type:varchar(1000);not null"`
	OwnerID     uint
	Owner       User    `gorm:"foreignKey:OwnerID"`
	// Tracks      []Track `gorm:"many2many:playlist_details;"`
    Details []PlaylistDetail `gorm:"foreignKey:PlaylistID"`
}
