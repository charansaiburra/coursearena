package com.coursearena.enrollment;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coursearena.course.Course;
import com.coursearena.course.CourseRepository;
import com.coursearena.enrollment.dto.CreateEnrollmentRequest;
import com.coursearena.enrollment.dto.EnrollmentResponse;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository,
                             UserRepository userRepository,
                             CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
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
}
