package com.coursearena.progress;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.coursearena.progress.dto.CourseProgressResponse;
import com.coursearena.progress.dto.LessonProgressResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@Tag(name = "Lesson Progress", description = "Lesson completion and course progress operations")
public class LessonProgressController {

    private final LessonProgressService progressService;

    public LessonProgressController(LessonProgressService progressService) {
        this.progressService = progressService;
    }

    @Operation(summary = "Mark a lesson as completed", security = @SecurityRequirement(name = "bearerAuth"))
    @PostMapping({"/api/courses/{courseSlug}/lessons/{lessonId}/complete", "/api/enrollments/{courseSlug}/lessons/{lessonId}/complete"})
    @ResponseStatus(HttpStatus.OK)
    public LessonProgressResponse completeLesson(@PathVariable String courseSlug,
                                                 @PathVariable Long lessonId,
                                                 Authentication authentication) {
        return progressService.completeLesson(courseSlug, lessonId, authentication);
    }

    @Operation(summary = "Get course progress for current user", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/api/courses/{courseSlug}/progress")
    public CourseProgressResponse getCourseProgress(@PathVariable String courseSlug,
                                                     Authentication authentication) {
        return progressService.getCourseProgress(courseSlug, authentication);
    }
}
