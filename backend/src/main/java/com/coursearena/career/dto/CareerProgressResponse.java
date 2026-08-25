package com.coursearena.career.dto;

import java.util.List;
import java.util.Map;

public record CareerProgressResponse(
    int totalTestsAttempted,
    int questionsSolved,
    double averageScorePercentage,
    double bestScorePercentage,
    List<String> strongTopics,
    List<String> weakTopics,
    List<Map<String, String>> recommendedCourses
) {}
