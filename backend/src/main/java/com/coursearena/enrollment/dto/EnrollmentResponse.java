package com.coursearena.enrollment.dto;

import com.coursearena.enrollment.Enrollment;

public record EnrollmentResponse(
        Long id,
        Long courseId,
        String courseSlug,
        String courseTitle,
        String enrolledAt
) {

    public static EnrollmentResponse fromEntity(Enrollment enrollment) {
        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getCourse().getId(),
                enrollment.getCourse().getSlug(),
                enrollment.getCourse().getTitle(),
                enrollment.getEnrolledAt().toString()
        );
    }
}
