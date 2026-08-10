package com.coursearena.practice.dto;

public record CodingExecutionResponse(
    String status,
    boolean passed,
    int testCasesPassed,
    int totalTestCases,
    long executionTimeMs,
    String output,
    String error
) {}
