package com.coursearena.practice.mcq;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface McqQuestionRepository extends JpaRepository<McqQuestion, Long> {
    List<McqQuestion> findByCategoryOrderByQuestionAsc(String category);
    List<McqQuestion> findByDifficultyOrderByQuestionAsc(String difficulty);
}
