package com.coursearena.auth.dto;

public record AuthResponse(String accessToken, String tokenType, String email, String name) {
}
