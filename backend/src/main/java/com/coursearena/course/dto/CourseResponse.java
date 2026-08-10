package com.coursearena.course.dto;

import com.coursearena.course.Course;

public record CourseResponse(
        Long id,
        String title,
        String slug,
        String description,
        String thumbnailUrl,
        Boolean published,
        String category,
        String difficulty
) {
    public static CourseResponse fromEntity(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getTitle(),
                course.getSlug(),
                course.getDescription(),
                course.getThumbnailUrl(),
                course.getPublished(),
                course.getCategory(),
                course.getDifficulty()
        );
    }
}
