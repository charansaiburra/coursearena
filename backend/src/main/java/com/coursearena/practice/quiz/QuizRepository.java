package com.coursearena.practice.quiz;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    Optional<Quiz> findByCourseSlug(String courseSlug);
    List<Quiz> findAllByOrderByTitleAsc();
}
