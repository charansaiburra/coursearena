package com.coursearena.enrollment.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateEnrollmentRequest(
        @NotBlank(message = "Course slug is required")
        String courseSlug
) {
}
