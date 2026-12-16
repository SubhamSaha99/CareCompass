package helpers

import (
	"crypto/sha256"
	"encoding/hex"
	"net"
	"strings"
)

func GenerateRateLimitKey(
	email string,
	remoteAddr string,
	key string,
) string {
	if host, _, err := net.SplitHostPort(remoteAddr); err == nil {
		remoteAddr = host
	}
	keyHash := sha256.Sum256([]byte(strings.ToLower(email) + ":" + remoteAddr))
	return key + hex.EncodeToString(keyHash[:])
}
