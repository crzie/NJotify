package controller

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/crzie/tpa-backend/data/request"
	"github.com/crzie/tpa-backend/data/response"
	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/service"
	"github.com/gin-gonic/gin"
)

type FollowController struct {
	followService service.FollowService
    userService service.UserService
    redisService service.RedisService
}

func NewFollowController(followService service.FollowService, userService service.UserService, redisService service.RedisService) *FollowController {
	return &FollowController{
		followService,
        userService,
        redisService,
	}
}

func (c *FollowController) Follow(ctx *gin.Context) {
	request := request.FollowRequest{}
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)
    user := c.userService.GetAuth(cookie)

	c.followService.Follow(cookie, request.UserId)

    err = c.redisService.ClearKey("profile_detail_by_username:"+user.Username)
    if err != nil {
        fmt.Println(err)
    }

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *FollowController) Unfollow(ctx *gin.Context) {
	request := request.FollowRequest{}
	err := ctx.ShouldBindJSON(&request)
	helper.CheckPanic(err)

	cookie, err := ctx.Cookie("auth")
	helper.CheckPanic(err)
    user := c.userService.GetAuth(cookie)

	c.followService.Unfollow(cookie, request.UserId)

    err = c.redisService.ClearKey("profile_detail_by_username:"+user.Username)
    if err != nil {
        fmt.Println(err)
    }

	helper.ReturnJSON(ctx, http.StatusOK, "OK", nil)
}

func (c *FollowController) GetFollowers(ctx *gin.Context) {
    _, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

    userId, err := strconv.ParseUint(ctx.Param("userId"), 10, 0)
	helper.CheckPanic(err)

    follows := c.followService.GetAllFollowers(uint(userId))

    userResponses := []response.UserResponse{}
    for _, follow := range follows {
        userResponses = append(userResponses, response.UserResponse{
            Id: follow.Follower.ID,
            Username: follow.Follower.Username,
            ImagePath: follow.Follower.ImagePath,
        })
    }

    helper.ReturnJSON(ctx, http.StatusOK, "OK", userResponses)
}

func (c *FollowController) GetFollowings(ctx *gin.Context) {
    _, err := ctx.Cookie("auth")
	helper.CheckPanic(err)

    userId, err := strconv.ParseUint(ctx.Param("userId"), 10, 0)
	helper.CheckPanic(err)

    follows := c.followService.GetAllFollowings(uint(userId))

    userResponses := []response.UserResponse{}
    for _, follow := range follows {
        userResponses = append(userResponses, response.UserResponse{
            Id: follow.Following.ID,
            Username: follow.Following.Username,
            ImagePath: follow.Following.ImagePath,
        })
    }

    helper.ReturnJSON(ctx, http.StatusOK, "OK", userResponses)
}
