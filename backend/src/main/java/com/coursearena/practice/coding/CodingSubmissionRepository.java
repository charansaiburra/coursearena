package com.coursearena.practice.coding;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.coursearena.user.User;

@Repository
public interface CodingSubmissionRepository extends JpaRepository<CodingSubmission, Long> {
    List<CodingSubmission> findByUserOrderBySubmittedAtDesc(User user);
    long countByUserAndStatus(User user, String status);
    long countByUser(User user);
}
