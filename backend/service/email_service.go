package service

import "github.com/crzie/tpa-backend/data/request"

type EmailService interface {
	Send(email request.EmailRequest)
}
