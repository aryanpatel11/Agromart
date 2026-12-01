package com.agromart.chat.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Service
public class JwtService {
    private final SecretKey key;
    public JwtService(@Value("${agromart.jwt.secret}") String secret) {
        if (secret == null || secret.length() < 48 || secret.startsWith("CHANGE_ME")) {
            throw new IllegalStateException("agromart.jwt.secret must be the same 48+ character secret used by user-service");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
    public Claims parse(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
    public UUID userId(String token) { return UUID.fromString(parse(token).getSubject()); }
}
