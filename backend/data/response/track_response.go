package response

type TrackResponse struct {
	Id          uint          `json:"id"`
	Name        string        `json:"name"`
	ListenCount int           `json:"listenCount"`
	AudioPath   string        `json:"audioPath"`
	Duration    int           `json:"duration"`
	Album       AlbumResponse `json:"album"`
}
