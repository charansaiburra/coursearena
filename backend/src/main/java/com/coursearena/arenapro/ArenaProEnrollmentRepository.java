package com.coursearena.arenapro;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ArenaProEnrollmentRepository extends JpaRepository<ArenaProEnrollment, Long> {

    List<ArenaProEnrollment> findByUserEmailOrderByEnrolledAtDesc(String email);

    boolean existsByUserEmailAndArenaProCourseSlug(String email, String slug);

    Optional<ArenaProEnrollment> findByUserEmailAndArenaProCourseSlug(String email, String slug);
}
