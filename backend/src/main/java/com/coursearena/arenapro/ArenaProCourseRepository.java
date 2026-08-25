package com.coursearena.arenapro;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ArenaProCourseRepository extends JpaRepository<ArenaProCourse, Long> {

    List<ArenaProCourse> findByPublishedTrueOrderByCreatedAtDesc();

    Optional<ArenaProCourse> findBySlug(String slug);

    Optional<ArenaProCourse> findBySlugAndPublishedTrue(String slug);
}
