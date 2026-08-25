package com.coursearena.arenapro;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.arenapro.dto.ArenaProCourseResponse;
import com.coursearena.arenapro.dto.ArenaProEnrollmentResponse;
import com.coursearena.arenapro.dto.ArenaProSessionResponse;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class ArenaProService {

    private final ArenaProCourseRepository courseRepository;
    private final ArenaProSessionRepository sessionRepository;
    private final ArenaProEnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;

    public ArenaProService(ArenaProCourseRepository courseRepository,
                           ArenaProSessionRepository sessionRepository,
                           ArenaProEnrollmentRepository enrollmentRepository,
                           UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.sessionRepository = sessionRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ArenaProCourseResponse> getAllCourses(String userEmail) {
        return courseRepository.findByPublishedTrueOrderByCreatedAtDesc().stream()
                .map(course -> {
                    boolean enrolled = userEmail != null && !userEmail.isBlank() &&
                            enrollmentRepository.existsByUserEmailAndArenaProCourseSlug(userEmail, course.getSlug());
                    int totalSessions = sessionRepository.findByCourseIdAndPublishedTrueOrderByStartTimeAsc(course.getId()).size();
                    return ArenaProCourseResponse.fromEntity(course, enrolled, totalSessions);
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ArenaProCourseResponse getCourseBySlug(String slug, String userEmail) {
        ArenaProCourse course = courseRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ArenaPro course not found"));

        boolean enrolled = userEmail != null && !userEmail.isBlank() &&
                enrollmentRepository.existsByUserEmailAndArenaProCourseSlug(userEmail, course.getSlug());
        int totalSessions = sessionRepository.findByCourseIdAndPublishedTrueOrderByStartTimeAsc(course.getId()).size();

        return ArenaProCourseResponse.fromEntity(course, enrolled, totalSessions);
    }

    @Transactional(readOnly = true)
    public List<ArenaProSessionResponse> getPublicCourseSessions(String slug) {
        ArenaProCourse course = courseRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ArenaPro course not found"));

        return sessionRepository.findByCourseIdAndPublishedTrueOrderByStartTimeAsc(course.getId()).stream()
                .map(session -> ArenaProSessionResponse.fromEntity(session, false))
                .collect(Collectors.toList());
    }

    @Transactional
    public ArenaProEnrollmentResponse enrollUser(String userEmail, String slug) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        ArenaProCourse course = courseRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ArenaPro course not found"));

        if (enrollmentRepository.existsByUserEmailAndArenaProCourseSlug(userEmail, slug)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User is already registered for this ArenaPro course");
        }

        ArenaProEnrollment enrollment = new ArenaProEnrollment(user, course);
        try {
            enrollment = enrollmentRepository.save(enrollment);
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User is already registered for this ArenaPro course");
        }

        ArenaProSessionResponse nextSession = findNextUpcomingSession(course.getId(), false);
        return ArenaProEnrollmentResponse.fromEntity(enrollment, nextSession);
    }

    @Transactional
    public void unenrollUser(String userEmail, String slug) {
        ArenaProEnrollment enrollment = enrollmentRepository.findByUserEmailAndArenaProCourseSlug(userEmail, slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        enrollmentRepository.delete(enrollment);
    }

    @Transactional(readOnly = true)
    public List<ArenaProEnrollmentResponse> getUserEnrollments(String userEmail) {
        return enrollmentRepository.findByUserEmailOrderByEnrolledAtDesc(userEmail).stream()
                .map(enrollment -> {
                    ArenaProSessionResponse nextSession = findNextUpcomingSession(enrollment.getArenaProCourse().getId(), true);
                    return ArenaProEnrollmentResponse.fromEntity(enrollment, nextSession);
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ArenaProSessionResponse> getUserCourseSessions(String userEmail, String slug) {
        if (!enrollmentRepository.existsByUserEmailAndArenaProCourseSlug(userEmail, slug)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You must be registered in this ArenaPro course to view private live sessions");
        }

        ArenaProCourse course = courseRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "ArenaPro course not found"));

        return sessionRepository.findByCourseIdAndPublishedTrueOrderByStartTimeAsc(course.getId()).stream()
                .map(session -> ArenaProSessionResponse.fromEntity(session, true))
                .collect(Collectors.toList());
    }

    private ArenaProSessionResponse findNextUpcomingSession(Long courseId, boolean includeMeetingUrl) {
        List<ArenaProSession> sessions = sessionRepository.findByCourseIdAndPublishedTrueOrderByStartTimeAsc(courseId);
        LocalDateTime now = LocalDateTime.now();

        ArenaProSession nextSession = sessions.stream()
                .filter(s -> "LIVE".equalsIgnoreCase(s.getSessionStatus()) || "UPCOMING".equalsIgnoreCase(s.getSessionStatus()))
                .filter(s -> s.getEndTime().isAfter(now))
                .findFirst()
                .orElse(sessions.isEmpty() ? null : sessions.get(sessions.size() - 1));

        return nextSession != null ? ArenaProSessionResponse.fromEntity(nextSession, includeMeetingUrl) : null;
    }
}
