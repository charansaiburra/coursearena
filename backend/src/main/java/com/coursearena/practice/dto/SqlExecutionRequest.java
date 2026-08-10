package com.coursearena.practice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SqlExecutionRequest(
    @NotBlank(message = "Query cannot be blank")
    @Size(max = 5000, message = "SQL query payload exceeds maximum size (5KB)")
    String query
) {}
