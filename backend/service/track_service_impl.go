package service

import (
	"errors"
	"fmt"
	"io"
	"math"
	"os"
	"path/filepath"

	"github.com/crzie/tpa-backend/helper"
	"github.com/crzie/tpa-backend/model"
	"github.com/crzie/tpa-backend/repository"
	"github.com/tcolgate/mp3"
)

type TrackServiceImpl struct {
	TrackRepository repository.TrackRepository
}

func NewTrackServiceImpl(trackRepository repository.TrackRepository) TrackService {
	return &TrackServiceImpl{
		TrackRepository: trackRepository,
	}
}

func (s *TrackServiceImpl) GetAll() []model.Track {
	return s.TrackRepository.GetAll()
}

func (s *TrackServiceImpl) GetTrackDuration(audioPath string) int {
	ext := filepath.Ext(audioPath)
	if ext != ".mp3" {
		helper.CheckPanic(errors.New("file extension is not .mp3"))
	}

	file, err := os.Open(audioPath)
	helper.CheckPanic(err)

	fileInfo, err := file.Stat()
	helper.CheckPanic(err)
	if fileInfo.Size() == 0 {
		helper.CheckPanic(errors.New("file is empty"))
	}

	d := mp3.NewDecoder(file)
	var frame mp3.Frame
	skipped := 0

	total := 0.0
	for {
		err := d.Decode(&frame, &skipped)
		if err != nil {
			if err == io.EOF {
				break
			}
			fmt.Printf("Error decoding frame: %v. Skipping frame.\n", err)
			continue
		}

		total += frame.Duration().Seconds()
	}

	return int(math.Floor(total))
}

func (s *TrackServiceImpl) GetById(trackId uint) *model.Track {
	return s.TrackRepository.GetById(trackId)
}

func (s *TrackServiceImpl) GetTopTracksByUserId(userId uint, number int) []model.Track {
	return s.TrackRepository.GetTopTracksByUserId(userId, number)
}

func (s *TrackServiceImpl) GetTopTracksByAlbumId(albumId uint, number int) []model.Track {
	return s.TrackRepository.GetTopTracksByAlbumId(albumId, number)
}

func (s *TrackServiceImpl) GetTopTracksByPlaylistId(playlistId uint, number int) []model.Track {
	return s.TrackRepository.GetTopTracksByPlaylistId(playlistId, number)
}

func (s *TrackServiceImpl) AddTrackListenCount(trackId uint) {
    s.TrackRepository.AddTrackListenCount(trackId)
}