package com.coursearena.arenapro.dto;

import com.coursearena.arenapro.ArenaProCourse;

public record ArenaProCourseResponse(
        Long id,
        String title,
        String slug,
        String description,
        String instructor,
        String category,
        String level,
        String duration,
        String priceStatus,
        Boolean isEnrolled,
        Integer totalSessions,
        String paymentNotice
) {
    public static ArenaProCourseResponse fromEntity(ArenaProCourse course, Boolean isEnrolled, Integer totalSessions) {
        return new ArenaProCourseResponse(
                course.getId(),
                course.getTitle(),
                course.getSlug(),
                course.getDescription(),
                course.getInstructor(),
                course.getCategory(),
                course.getLevel(),
                course.getDuration(),
                course.getPriceStatus() != null ? course.getPriceStatus() : "Premium",
                Boolean.TRUE.equals(isEnrolled),
                totalSessions != null ? totalSessions : 0,
                "Premium access requires payment. Payment integration coming soon."
        );
    }
}
