package request

type EmailRequest struct {
	ToEmail     string `validate:"required"`
	Subject     string `validate:"required"`
	ContentHTML string `validate:"required"`
}
