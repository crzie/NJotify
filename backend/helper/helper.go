package helper

import (
	"math/rand"
	"mime/multipart"
	"os"
	"path/filepath"

	"github.com/crzie/tpa-backend/data/response"
	"github.com/gin-gonic/gin"
)

func CheckPanic(err error) {
	if err != nil {
		panic(err)
	}
}

func ReturnJSON(ctx *gin.Context, code int, status string, data interface{}) {
	response := response.WebResponse{
		Code:   code,
		Status: status,
		Data:   data,
	}

	ctx.Header("Content-type", "application/json")
	ctx.JSON(code, response)
}

func GenerateRandomString(n int) string {
	const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
	b := make([]byte, n)

	for i := range b {
		b[i] = letters[rand.Intn(len(letters))]
	}
	return string(b)
}

func SaveFileGetPath(ctx *gin.Context, file *multipart.FileHeader) string {
	extension := filepath.Ext(file.Filename)
	newName := GenerateRandomString(30) + extension

	for {
		if _, err := os.Stat(filepath.Join("./storage", newName)); os.IsNotExist(err) {
			break
		}
		newName = GenerateRandomString(30) + extension
	}

	path := filepath.Join("./storage/", newName)
	err := ctx.SaveUploadedFile(file, path)
	CheckPanic(err)

	return path
}

func DamerauLevenshteinDistance(s1 string, s2 string) int {
	// Create a table to store the results of subproblems
	dy := len(s1)
	dx := len(s2)
	dp := make([][]int, dy+1)
	for i := range dp {
		dp[i] = make([]int, dx+1)
	}

	for i := 0; i <= dy; i++ {
		dp[i][0] = i
	}
	for j := 0; j <= dx; j++ {
		dp[0][j] = j
	}

	// for i := 0; i <= dy; i++ {
	//     for j := 0; j <= dx; j++ {
	//         if s1[i-1] == s2[j-1] {
	//             dp[i][j] = dp[i-1][j-1]
	//         } else {
	//             dp[i][j] = 1 + Min(Min(dp[i-1][j], dp[i][j-1]), dp[i-1][j-1])
	//         }
	//     }
	// }

	// Populate the table using dynamic programming
	for i := 1; i <= dy; i++ {
		for j := 1; j <= dx; j++ {
			cost := 0
			if s1[i-1] != s2[j-1] {
				cost = 1
			}
			dp[i][j] = Min(Min(dp[i-1][j]+1, dp[i][j-1]+1), dp[i-1][j-1]+cost)

			// Check for transpositions
			if i > 1 && j > 1 && s1[i-1] == s2[j-2] && s1[i-2] == s2[j-1] {
				dp[i][j] = Min(dp[i][j], dp[i-2][j-2]+cost)
			}
		}
	}

	// Return the edit distance
	return dp[len(s1)][len(s2)]
}

func Min(a int, b int) int {
	if a < b {
		return a
	}
	return b
}
