package com.coursearena.practice.sql;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.coursearena.user.User;

@Repository
public interface SqlSubmissionRepository extends JpaRepository<SqlSubmission, Long> {
    List<SqlSubmission> findByUserOrderBySubmittedAtDesc(User user);
    long countByUserAndStatus(User user, String status);
    long countByUser(User user);
}
