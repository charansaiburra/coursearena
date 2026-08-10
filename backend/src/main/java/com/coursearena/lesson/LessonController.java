package com.coursearena.lesson;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.coursearena.lesson.dto.LessonResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/courses/{courseSlug}/lessons")
@Tag(name = "Lessons", description = "Lesson access operations")
public class LessonController {

    private final LessonService lessonService;

    public LessonController(LessonService lessonService) {
        this.lessonService = lessonService;
    }

    @Operation(summary = "List lessons for a course", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping
    public List<LessonResponse> listLessons(@PathVariable String courseSlug, Authentication authentication) {
        return lessonService.listCourseLessons(courseSlug, authentication);
    }

    @Operation(summary = "Get a lesson by ID for a course", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/{lessonId}")
    public LessonResponse getLesson(@PathVariable String courseSlug,
                                    @PathVariable Long lessonId,
                                    Authentication authentication) {
        return lessonService.getCourseLesson(courseSlug, lessonId, authentication);
    }
}
