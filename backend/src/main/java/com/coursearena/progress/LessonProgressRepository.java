package com.coursearena.progress;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {

    Optional<LessonProgress> findByEnrollmentIdAndLessonId(Long enrollmentId, Long lessonId);

    boolean existsByEnrollmentIdAndLessonId(Long enrollmentId, Long lessonId);

    List<LessonProgress> findByEnrollmentId(Long enrollmentId);

    List<LessonProgress> findByEnrollmentUserEmailAndEnrollmentCourseSlug(String userEmail, String courseSlug);

    long countByEnrollmentId(Long enrollmentId);

    void deleteByEnrollmentId(Long enrollmentId);
}
