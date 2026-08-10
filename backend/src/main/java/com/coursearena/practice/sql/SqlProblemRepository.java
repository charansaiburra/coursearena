package com.coursearena.practice.sql;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SqlProblemRepository extends JpaRepository<SqlProblem, Long> {
    Optional<SqlProblem> findBySlug(String slug);
    List<SqlProblem> findByCategoryOrderByTitleAsc(String category);
    List<SqlProblem> findByDifficultyOrderByTitleAsc(String difficulty);
}
