package com.coursearena.practice.dto;

import java.time.LocalDateTime;
import java.util.List;

public record QuizAttemptResponse(
    Long attemptId,
    Long quizId,
    String quizTitle,
    int score,
    int totalQuestions,
    double percentage,
    boolean passed,
    double passingScorePercentage,
    LocalDateTime completedAt,
    List<QuestionResultDto> questionResults,
    String aiRecommendation
) {
    public record QuestionResultDto(
        Long questionId,
        String question,
        String optionA,
        String optionB,
        String optionC,
        String optionD,
        String userOption,
        String correctOption,
        String explanation,
        boolean isCorrect
    ) {}
}
