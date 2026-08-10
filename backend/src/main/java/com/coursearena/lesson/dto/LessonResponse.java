package com.coursearena.lesson.dto;

import java.time.LocalDateTime;

import com.coursearena.lesson.Lesson;

public record LessonResponse(
        Long id,
        String title,
        String content,
        Integer lessonOrder,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static LessonResponse fromEntity(Lesson lesson) {
        return new LessonResponse(
                lesson.getId(),
                lesson.getTitle(),
                lesson.getContent(),
                lesson.getLessonOrder(),
                lesson.getCreatedAt(),
                lesson.getUpdatedAt()
        );
    }
}
