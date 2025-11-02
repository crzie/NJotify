package service

import (
	"os"

	"github.com/crzie/tpa-backend/data/request"
	"github.com/go-playground/validator/v10"
	"gopkg.in/gomail.v2"
)

type EmailServiceImpl struct {
	Validate *validator.Validate
}

func NewEmailServiceImpl(validate *validator.Validate) EmailService {
	return &EmailServiceImpl{
		Validate: validate,
	}
}

func (s *EmailServiceImpl) Send(email request.EmailRequest) {
	m := gomail.NewMessage()
	m.SetHeader("From", os.Getenv("SMTP_EMAIL"))
	m.SetHeader("To", email.ToEmail)
	m.SetHeader("Subject", email.Subject)
	m.SetBody("text/html", email.ContentHTML)

	d := gomail.NewDialer("smtp.gmail.com", 587, os.Getenv("SMTP_EMAIL"), os.Getenv("SMTP_PASSWORD"))

	if err := d.DialAndSend(m); err != nil {
		panic(err)
	}
}
