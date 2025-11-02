package model

type Follow struct {
	FollowerID  uint `gorm:"primaryKey"`
	Follower    User `gorm:"foreignKey:FollowerID"`
	FollowingID uint `gorm:"primaryKey"`
	Following   User `gorm:"foreignKey:FollowingID"`
}