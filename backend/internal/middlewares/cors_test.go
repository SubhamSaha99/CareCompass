package middlewares

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestCORS(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	router.Use(CORS("https://app.example.com, http://localhost:5173"))
	router.Any("/", func(c *gin.Context) {
		c.Status(http.StatusOK)
	})

	tests := []struct {
		name             string
		method           string
		origin           string
		wantStatus       int
		wantAllowOrigin  string
		wantAllowMethods string
		wantVary         string
	}{
		{
			name:            "allowed origin",
			method:          http.MethodGet,
			origin:          "https://app.example.com",
			wantStatus:      http.StatusOK,
			wantAllowOrigin: "https://app.example.com",
			wantVary:        "Origin",
		},
		{
			name:             "allowed preflight",
			method:           http.MethodOptions,
			origin:           "http://localhost:5173",
			wantStatus:       http.StatusNoContent,
			wantAllowOrigin:  "http://localhost:5173",
			wantAllowMethods: "GET, POST, PUT, PATCH, DELETE, OPTIONS",
			wantVary:         "Origin",
		},
		{
			name:       "disallowed preflight",
			method:     http.MethodOptions,
			origin:     "https://attacker.example",
			wantStatus: http.StatusForbidden,
			wantVary:   "Origin",
		},
		{
			name:       "request without origin",
			method:     http.MethodGet,
			wantStatus: http.StatusOK,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			request := httptest.NewRequest(tt.method, "/", nil)
			if tt.origin != "" {
				request.Header.Set("Origin", tt.origin)
			}
			response := httptest.NewRecorder()

			router.ServeHTTP(response, request)

			if response.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d", response.Code, tt.wantStatus)
			}
			if got := response.Header().Get("Access-Control-Allow-Origin"); got != tt.wantAllowOrigin {
				t.Errorf("allow-origin = %q, want %q", got, tt.wantAllowOrigin)
			}
			if got := response.Header().Get("Access-Control-Allow-Methods"); got != tt.wantAllowMethods {
				t.Errorf("allow-methods = %q, want %q", got, tt.wantAllowMethods)
			}
			if got := response.Header().Get("Vary"); got != tt.wantVary {
				t.Errorf("vary = %q, want %q", got, tt.wantVary)
			}
		})
	}
}
