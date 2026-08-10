package com.coursearena.lesson;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coursearena.course.Course;
import com.coursearena.course.CourseNotFoundException;
import com.coursearena.course.CourseRepository;
import com.coursearena.enrollment.EnrollmentRepository;
import com.coursearena.lesson.dto.LessonResponse;

@Service
public class LessonService {

    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public LessonService(LessonRepository lessonRepository,
                         CourseRepository courseRepository,
                         EnrollmentRepository enrollmentRepository) {
        this.lessonRepository = lessonRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Transactional(readOnly = true)
    public List<LessonResponse> listCourseLessons(String courseSlug, Authentication authentication) {
        Course course = courseRepository.findBySlug(courseSlug)
                .orElseThrow(() -> new CourseNotFoundException("Course not found"));

        String email = authentication.getName();
        verifyEnrollment(email, courseSlug);

        return lessonRepository.findByCourseSlugOrderByLessonOrderAsc(courseSlug).stream()
                .map(LessonResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public LessonResponse getCourseLesson(String courseSlug, Long lessonId, Authentication authentication) {
        Course course = courseRepository.findBySlug(courseSlug)
                .orElseThrow(() -> new CourseNotFoundException("Course not found"));

        String email = authentication.getName();
        verifyEnrollment(email, courseSlug);

        Lesson lesson = lessonRepository.findByIdAndCourseSlug(lessonId, courseSlug)
                .orElseThrow(() -> new LessonNotFoundException("Lesson not found"));

        return LessonResponse.fromEntity(lesson);
    }

    private void verifyEnrollment(String email, String courseSlug) {
        boolean enrolled = enrollmentRepository.existsByUserEmailAndCourseSlug(email, courseSlug);
        if (!enrolled) {
            throw new CourseAccessDeniedException("User is not enrolled in the course");
        }
    }
}
