package com.coursearena.progress.dto;

import java.time.LocalDateTime;

import com.coursearena.progress.LessonProgress;

public class LessonProgressResponse {

    private Long id;
    private Long enrollmentId;
    private Long lessonId;
    private String lessonTitle;
    private String courseSlug;
    private LocalDateTime completedAt;

    public LessonProgressResponse() {
    }

    public LessonProgressResponse(Long id, Long enrollmentId, Long lessonId, String lessonTitle, String courseSlug, LocalDateTime completedAt) {
        this.id = id;
        this.enrollmentId = enrollmentId;
        this.lessonId = lessonId;
        this.lessonTitle = lessonTitle;
        this.courseSlug = courseSlug;
        this.completedAt = completedAt;
    }

    public static LessonProgressResponse fromEntity(LessonProgress progress) {
        return new LessonProgressResponse(
                progress.getId(),
                progress.getEnrollment().getId(),
                progress.getLesson().getId(),
                progress.getLesson().getTitle(),
                progress.getLesson().getCourse().getSlug(),
                progress.getCompletedAt()
        );
    }

    public Long getId() {
        return id;
    }

    public Long getEnrollmentId() {
        return enrollmentId;
    }

    public Long getLessonId() {
        return lessonId;
    }

    public String getLessonTitle() {
        return lessonTitle;
    }

    public String getCourseSlug() {
        return courseSlug;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setEnrollmentId(Long enrollmentId) {
        this.enrollmentId = enrollmentId;
    }

    public void setLessonId(Long lessonId) {
        this.lessonId = lessonId;
    }

    public void setLessonTitle(String lessonTitle) {
        this.lessonTitle = lessonTitle;
    }

    public void setCourseSlug(String courseSlug) {
        this.courseSlug = courseSlug;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
