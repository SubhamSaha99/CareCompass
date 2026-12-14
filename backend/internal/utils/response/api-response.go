package response

import "github.com/gin-gonic/gin"

type APIError struct {
	Code string `json:"code"`
}

// APIResponse is the common JSON envelope returned by the HTTP API.
type APIResponse struct {
	Success bool      `json:"success"`
	Message string    `json:"message"`
	Data    any       `json:"data,omitempty"`
	Error   *APIError `json:"error,omitempty"`
}

// For Success response,
func Success(
	c *gin.Context,
	status int,
	message string,
	data any,
) {
	c.JSON(status, APIResponse{Success: true, Message: message, Data: data})
}

// For Failure response
func Failure(c *gin.Context, status int, code, message string) {
	c.JSON(status, APIResponse{
		Success: false,
		Message: message,
		Error:   &APIError{Code: code},
	})
}
