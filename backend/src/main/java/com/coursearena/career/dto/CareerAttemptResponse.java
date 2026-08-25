package com.coursearena.career.dto;

import java.time.LocalDateTime;

public record CareerAttemptResponse(
    Long id,
    String testTitle,
    int score,
    int totalQuestions,
    double percentage,
    LocalDateTime completedAt
) {}
