package com.coursearena.enrollment;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    List<Enrollment> findByUserEmailOrderByEnrolledAtDesc(String email);

    boolean existsByUserEmailAndCourseSlug(String email, String slug);

    Optional<Enrollment> findByUserEmailAndCourseSlug(String email, String slug);
}
