package com.coursearena.auth;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    @Test
    void shouldValidateGeneratedTokenAndExtractSubject() {
        JwtService jwtService = new JwtService("test-secret-key-1234567890-test-secret-key-1234567890", 60_000L);

        String token = jwtService.generateToken("ada@example.com", Map.of("name", "Ada"));

        assertThat(jwtService.isTokenValid(token)).isTrue();
        assertThat(jwtService.extractSubject(token)).isEqualTo("ada@example.com");
    }

    @Test
    void shouldRejectExpiredToken() {
        JwtService jwtService = new JwtService("test-secret-key-1234567890-test-secret-key-1234567890", -1L);

        String token = jwtService.generateToken("ada@example.com", Map.of("name", "Ada"));

        assertThat(jwtService.isTokenValid(token)).isFalse();
    }
}
