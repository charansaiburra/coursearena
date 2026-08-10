package com.coursearena.practice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CodingExecutionRequest(
    @NotBlank(message = "Language cannot be blank")
    String language,

    @NotBlank(message = "Code cannot be blank")
    @Size(max = 50000, message = "Code payload exceeds maximum allowed size (50KB)")
    String code
) {}
