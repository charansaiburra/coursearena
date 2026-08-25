package com.coursearena.arenapro.dto;

import java.time.LocalDateTime;

import com.coursearena.arenapro.ArenaProEnrollment;

public record ArenaProEnrollmentResponse(
        Long id,
        Long courseId,
        String courseTitle,
        String courseSlug,
        String description,
        String instructor,
        String category,
        String level,
        String duration,
        String priceStatus,
        LocalDateTime enrolledAt,
        String status,
        ArenaProSessionResponse nextSession,
        String paymentNotice
) {
    public static ArenaProEnrollmentResponse fromEntity(ArenaProEnrollment enrollment, ArenaProSessionResponse nextSession) {
        var course = enrollment.getArenaProCourse();
        return new ArenaProEnrollmentResponse(
                enrollment.getId(),
                course.getId(),
                course.getTitle(),
                course.getSlug(),
                course.getDescription(),
                course.getInstructor(),
                course.getCategory(),
                course.getLevel(),
                course.getDuration(),
                course.getPriceStatus() != null ? course.getPriceStatus() : "Premium",
                enrollment.getEnrolledAt(),
                enrollment.getStatus(),
                nextSession,
                "Premium access active. Payment integration coming soon."
        );
    }
}
