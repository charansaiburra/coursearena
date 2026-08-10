package com.coursearena.practice.dto;

import java.time.LocalDateTime;

public record QuizAttemptResponse(
    Long attemptId,
    Long quizId,
    String quizTitle,
    int score,
    int totalQuestions,
    double percentage,
    LocalDateTime completedAt
) {}
