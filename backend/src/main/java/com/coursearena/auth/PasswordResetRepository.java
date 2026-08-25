package com.coursearena.auth;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.coursearena.user.User;

@Repository
public interface PasswordResetRepository extends JpaRepository<PasswordResetToken, Long> {

    List<PasswordResetToken> findByUserOrderByCreatedAtDesc(User user);

    Optional<PasswordResetToken> findTopByUserAndUsedFalseOrderByCreatedAtDesc(User user);

    void deleteByUser(User user);
}
