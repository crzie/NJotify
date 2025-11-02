package request

type CreateQueueRequest struct {
	TrackIDs []uint `json:"trackIds"`
}
