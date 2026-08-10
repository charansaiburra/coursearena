package com.coursearena.practice.dto;

public record PracticeStatsResponse(
    long problemsAttempted,
    long problemsSolved,
    long quizAttempts,
    double averageQuizScorePercentage
) {}
