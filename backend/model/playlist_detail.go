package model

import "time"

type PlaylistDetail struct {
	PlaylistID uint     `gorm:"primaryKey"`
	Playlist   Playlist `gorm:"foreignKey:PlaylistID"`
	TrackID    uint     `gorm:"primaryKey"`
	Track      Track    `gorm:"foreignKey:TrackID"`
	CreatedAt  time.Time `gorm:"not null"`
}
