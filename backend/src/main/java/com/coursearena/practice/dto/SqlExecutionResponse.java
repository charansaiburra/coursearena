package com.coursearena.practice.dto;

import java.util.List;
import java.util.Map;

public record SqlExecutionResponse(
    String status,
    List<Map<String, Object>> result,
    long executionTimeMs,
    String message
) {}
