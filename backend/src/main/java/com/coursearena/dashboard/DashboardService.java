package com.coursearena.dashboard;

import java.util.ArrayList;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coursearena.course.Course;
import com.coursearena.dashboard.dto.DashboardCourseProgressItem;
import com.coursearena.dashboard.dto.DashboardResponse;
import com.coursearena.dashboard.dto.UserSummaryResponse;
import com.coursearena.enrollment.Enrollment;
import com.coursearena.enrollment.EnrollmentRepository;
import com.coursearena.lesson.Lesson;
import com.coursearena.lesson.LessonRepository;
import com.coursearena.progress.LessonProgressRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonRepository lessonRepository;
    private final LessonProgressRepository progressRepository;

    public DashboardService(UserRepository userRepository,
                            EnrollmentRepository enrollmentRepository,
                            LessonRepository lessonRepository,
                            LessonProgressRepository progressRepository) {
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.lessonRepository = lessonRepository;
        this.progressRepository = progressRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getStudentDashboard(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        UserSummaryResponse userSummary = new UserSummaryResponse(user.getId(), user.getName(), user.getEmail());

        List<Enrollment> enrollments = enrollmentRepository.findByUserEmailOrderByEnrolledAtDesc(email);
        List<DashboardCourseProgressItem> courseItems = new ArrayList<>();
        int totalCompletedLessonsAcrossAll = 0;

        for (Enrollment enrollment : enrollments) {
            Course course = enrollment.getCourse();
            List<Lesson> lessons = lessonRepository.findByCourseSlugOrderByLessonOrderAsc(course.getSlug());
            long completedCount = progressRepository.countByEnrollmentId(enrollment.getId());

            int totalLessons = lessons.size();
            int completedLessons = (int) completedCount;
            totalCompletedLessonsAcrossAll += completedLessons;

            double percentage = totalLessons > 0 ? (double) completedLessons / totalLessons * 100.0 : 0.0;
            double roundedPercentage = Math.round(percentage * 100.0) / 100.0;

            courseItems.add(new DashboardCourseProgressItem(
                    course.getId(),
                    course.getTitle(),
                    course.getSlug(),
                    course.getDescription(),
                    course.getThumbnailUrl(),
                    enrollment.getEnrolledAt(),
                    totalLessons,
                    completedLessons,
                    roundedPercentage
            ));
        }

        return new DashboardResponse(
                userSummary,
                enrollments.size(),
                totalCompletedLessonsAcrossAll,
                courseItems
        );
    }
}
