package com.coursearena.practice.dto;

import java.util.Map;

import jakarta.validation.constraints.NotNull;

public record QuizAttemptRequest(
    @NotNull(message = "Answers map cannot be null")
    Map<Long, String> answers // questionId -> selectedOption ('optionA', 'optionB', etc. or 'A', 'B')
) {}
