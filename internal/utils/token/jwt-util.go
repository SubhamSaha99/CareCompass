package token

import (
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"go.mongodb.org/mongo-driver/v2/bson"
)

func GenerateJWT(
	userId bson.ObjectID,
	tokeExpiry time.Duration,
	jwtSecret []byte,
) (string, error) {
	expiresAt := time.Now().Add(tokeExpiry)

	claims := jwt.RegisteredClaims{
		Subject:   userId.Hex(),
		IssuedAt:  jwt.NewNumericDate(time.Now()),
		ExpiresAt: jwt.NewNumericDate(expiresAt),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	signedToken, err := token.SignedString(jwtSecret)
	if err != nil {
		return "", fmt.Errorf("sign JWT: %w", err)
	}
	return signedToken, nil
}
