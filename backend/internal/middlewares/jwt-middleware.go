package middlewares

import (
	"context"
	"net/http"
	"strings"

	"github.com/SubhamSaha99/CareCompass/internal/utils/token"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/bson"
)

const AuthenticatedUserIDKey = "userID"
const AuthenticatedSessionIDKey = "sessionID"

type SessionValidator interface {
	IsSessionActive(ctx context.Context, sessionID string, userID bson.ObjectID) (bool, error)
}

func AuthMiddleware(jwtSecret string, sessions SessionValidator) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")

		parts := strings.SplitN(authHeader, " ", 2)

		if len(parts) != 2 ||
			!strings.EqualFold(parts[0], "Bearer") {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Missing or invalid authorization header",
			})
			return
		}

		claims, err := token.ParseJWT(parts[1], token.DeriveSecret([]byte(jwtSecret), "access"))
		if err != nil || claims.Type != token.AccessTokenType || claims.SessionID == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Invalid or expired token",
			})
			return
		}

		if claims.Subject == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Invalid token claims",
			})
			return
		}
		userID, err := bson.ObjectIDFromHex(claims.Subject)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Invalid token subject",
			})
			return
		}
		active, err := sessions.IsSessionActive(c.Request.Context(), claims.SessionID, userID)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusServiceUnavailable, gin.H{"message": "Session validation is temporarily unavailable"})
			return
		}
		if !active {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "Session is no longer active"})
			return
		}

		c.Set(AuthenticatedUserIDKey, userID)
		c.Set(AuthenticatedSessionIDKey, claims.SessionID)
		c.Next()
	}
}
