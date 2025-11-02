package service

import (
	"os"
	"strconv"

	"github.com/crzie/tpa-backend/data/response"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"github.com/crzie/tpa-backend/repository"
	"github.com/golang-jwt/jwt/v4"
)

type FollowServiceImpl struct {
	FollowRepository repository.FollowRepository
}

func NewFollowServiceImpl(followRepository repository.FollowRepository) FollowService {
	return &FollowServiceImpl{
		FollowRepository: followRepository,
	}
}

func (s *FollowServiceImpl) Follow(tokenString string, followingId uint) {
    token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

	s.FollowRepository.Save(model.Follow{
        FollowerID: uint(userId),
        FollowingID: uint(followingId),
    })
}

func (s *FollowServiceImpl) Unfollow(tokenString string, followingId uint) {
    token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	userId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

    s.FollowRepository.Delete(uint(userId), followingId)
}

func (s *FollowServiceImpl) GetAllFollowers(followingId uint) []model.Follow {
	return s.FollowRepository.GetAllFollowers(followingId)
}

func (s *FollowServiceImpl) GetAllFollowings(followerId uint) []model.Follow {
	return s.FollowRepository.GetAllFollowings(followerId)
}

func (s *FollowServiceImpl) GetMutuals(tokenString string, userId uint) []response.UserResponse {
    token, _ := jwt.ParseWithClaims(tokenString, &jwt.RegisteredClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	claims := token.Claims.(*jwt.RegisteredClaims)

	currentUserId, err := strconv.ParseUint(claims.Subject, 10, 0)
	helper.CheckPanic(err)

    currUserFollowing := s.FollowRepository.GetAllFollowings(uint(currentUserId))
    visitedUserFollowing := s.FollowRepository.GetAllFollowings(uint(userId))

    mutuals :=  []response.UserResponse{}
    for _, followA := range currUserFollowing {
        for _, followB := range visitedUserFollowing {
            if followA.FollowingID == followB.FollowingID {
                mutuals = append(mutuals, response.UserResponse{
                    Id: followA.Following.ID,
                    Username: followA.Following.Username,
                    ImagePath: followA.Following.ImagePath,
                })
            }
        }
    }

    return mutuals
}