package com.coursearena.lesson;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LessonRepository extends JpaRepository<Lesson, Long> {

    List<Lesson> findByCourseSlugOrderByLessonOrderAsc(String slug);

    Optional<Lesson> findByIdAndCourseSlug(Long id, String slug);
}
