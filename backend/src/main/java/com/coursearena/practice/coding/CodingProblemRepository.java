package com.coursearena.practice.coding;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CodingProblemRepository extends JpaRepository<CodingProblem, Long> {
    Optional<CodingProblem> findBySlug(String slug);
    List<CodingProblem> findByCategoryOrderByTitleAsc(String category);
    List<CodingProblem> findByDifficultyOrderByTitleAsc(String difficulty);
}
