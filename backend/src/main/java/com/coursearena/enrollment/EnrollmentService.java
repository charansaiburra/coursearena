package com.coursearena.enrollment;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.course.Course;
import com.coursearena.course.CourseRepository;
import com.coursearena.enrollment.dto.CreateEnrollmentRequest;
import com.coursearena.enrollment.dto.EnrollmentResponse;
import com.coursearena.progress.LessonProgressRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final LessonProgressRepository lessonProgressRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository,
                             UserRepository userRepository,
                             CourseRepository courseRepository,
                             LessonProgressRepository lessonProgressRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.lessonProgressRepository = lessonProgressRepository;
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getEnrollmentsForUser(String email) {
        return enrollmentRepository.findByUserEmailOrderByEnrolledAtDesc(email).stream()
                .map(EnrollmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public EnrollmentResponse enrollUser(String email, CreateEnrollmentRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (enrollmentRepository.existsByUserEmailAndCourseSlug(email, request.courseSlug())) {
            throw new EnrollmentAlreadyExistsException("User is already enrolled in this course");
        }

        Course course = courseRepository.findBySlug(request.courseSlug())
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        Enrollment enrollment = new Enrollment(user, course);
        return EnrollmentResponse.fromEntity(enrollmentRepository.save(enrollment));
    }

    @Transactional
    public void unenrollUser(String userEmail, String courseSlug) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Enrollment enrollment = enrollmentRepository.findByUserEmailOrderByEnrolledAtDesc(userEmail).stream()
                .filter(e -> e.getCourse().getSlug().equalsIgnoreCase(courseSlug))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enrollment not found for course " + courseSlug));

        if (!enrollment.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized unenrollment request");
        }

        lessonProgressRepository.deleteByEnrollmentId(enrollment.getId());
        enrollmentRepository.delete(enrollment);
    }
}
