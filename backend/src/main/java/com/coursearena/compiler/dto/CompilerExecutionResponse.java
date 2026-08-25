package com.coursearena.compiler.dto;

public record CompilerExecutionResponse(
    String status, // SUCCESS, COMPILE_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, DOCKER_REQUIRED, INVALID_REQUEST
    String stdout,
    String stderr,
    long executionTimeMs,
    int exitCode
) {}
