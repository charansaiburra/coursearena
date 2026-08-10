package com.coursearena.progress;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coursearena.course.Course;
import com.coursearena.course.CourseNotFoundException;
import com.coursearena.course.CourseRepository;
import com.coursearena.enrollment.Enrollment;
import com.coursearena.enrollment.EnrollmentRepository;
import com.coursearena.lesson.CourseAccessDeniedException;
import com.coursearena.lesson.Lesson;
import com.coursearena.lesson.LessonNotFoundException;
import com.coursearena.lesson.LessonRepository;
import com.coursearena.progress.dto.CourseProgressResponse;
import com.coursearena.progress.dto.LessonProgressResponse;

@Service
public class LessonProgressService {

    private final LessonProgressRepository progressRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonRepository lessonRepository;

    public LessonProgressService(LessonProgressRepository progressRepository,
                                 CourseRepository courseRepository,
                                 EnrollmentRepository enrollmentRepository,
                                 LessonRepository lessonRepository) {
        this.progressRepository = progressRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.lessonRepository = lessonRepository;
    }

    @Transactional
    public LessonProgressResponse completeLesson(String courseSlug, Long lessonId, Authentication authentication) {
        String email = authentication.getName();

        Course course = courseRepository.findBySlug(courseSlug)
                .orElseThrow(() -> new CourseNotFoundException("Course not found"));

        Enrollment enrollment = enrollmentRepository.findByUserEmailAndCourseSlug(email, courseSlug)
                .orElseThrow(() -> new CourseAccessDeniedException("User is not enrolled in the course"));

        Lesson lesson = lessonRepository.findByIdAndCourseSlug(lessonId, courseSlug)
                .orElseThrow(() -> new LessonNotFoundException("Lesson not found"));

        // Idempotent completion check
        LessonProgress progress = progressRepository.findByEnrollmentIdAndLessonId(enrollment.getId(), lesson.getId())
                .orElseGet(() -> progressRepository.save(new LessonProgress(enrollment, lesson)));

        return LessonProgressResponse.fromEntity(progress);
    }

    @Transactional(readOnly = true)
    public CourseProgressResponse getCourseProgress(String courseSlug, Authentication authentication) {
        String email = authentication.getName();

        Course course = courseRepository.findBySlug(courseSlug)
                .orElseThrow(() -> new CourseNotFoundException("Course not found"));

        Enrollment enrollment = enrollmentRepository.findByUserEmailAndCourseSlug(email, courseSlug)
                .orElseThrow(() -> new CourseAccessDeniedException("User is not enrolled in the course"));

        List<Lesson> lessons = lessonRepository.findByCourseSlugOrderByLessonOrderAsc(courseSlug);
        List<LessonProgress> completedProgress = progressRepository.findByEnrollmentId(enrollment.getId());

        List<Long> completedLessonIds = completedProgress.stream()
                .map(p -> p.getLesson().getId())
                .collect(Collectors.toList());

        int totalLessons = lessons.size();
        int completedCount = completedLessonIds.size();
        double percentage = totalLessons > 0 ? (double) completedCount / totalLessons * 100.0 : 0.0;

        return new CourseProgressResponse(
                course.getSlug(),
                course.getTitle(),
                totalLessons,
                completedCount,
                Math.round(percentage * 100.0) / 100.0,
                completedLessonIds
        );
    }
}
