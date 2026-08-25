package com.coursearena.compiler.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompilerExecutionRequest(
    @NotBlank(message = "Language cannot be blank")
    String language,

    @NotBlank(message = "Code payload cannot be blank")
    @Size(max = 50000, message = "Source code exceeds maximum allowed limit (50KB)")
    String code,

    @Size(max = 10000, message = "Input payload exceeds maximum allowed limit (10KB)")
    String input
) {}
