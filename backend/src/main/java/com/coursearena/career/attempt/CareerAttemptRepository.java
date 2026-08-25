package com.coursearena.career.attempt;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.coursearena.user.User;

@Repository
public interface CareerAttemptRepository extends JpaRepository<CareerAttempt, Long> {
    List<CareerAttempt> findByUserOrderByCompletedAtDesc(User user);
    long countByUser(User user);
}
