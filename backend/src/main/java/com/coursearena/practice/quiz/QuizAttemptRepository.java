package com.coursearena.practice.quiz;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.coursearena.user.User;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByUserOrderByCompletedAtDesc(User user);
    List<QuizAttempt> findByUserAndQuizOrderByCompletedAtDesc(User user, Quiz quiz);
    long countByUser(User user);
}
