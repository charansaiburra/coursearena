package com.coursearena.auth;

import java.security.SecureRandom;
import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final int EXPIRATION_MINUTES = 15;
    private static final int MAX_ATTEMPTS = 5;

    private final UserRepository userRepository;
    private final PasswordResetRepository passwordResetRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${spring.mail.host:}")
    private String mailHost;

    public PasswordResetService(UserRepository userRepository,
                                PasswordResetRepository passwordResetRepository,
                                PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordResetRepository = passwordResetRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public String requestResetCode(String email) {
        User user = userRepository.findByEmail(email != null ? email.trim() : "")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found with this email address"));

        // Invalidate old tokens for this user
        passwordResetRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user)
                .ifPresent(token -> {
                    token.setUsed(true);
                    passwordResetRepository.save(token);
                });

        // Generate 6-digit random verification code
        SecureRandom random = new SecureRandom();
        String code = String.format("%06d", random.nextInt(1000000));
        String codeHash = passwordEncoder.encode(code);

        PasswordResetToken token = new PasswordResetToken(
                user,
                codeHash,
                LocalDateTime.now().plusMinutes(EXPIRATION_MINUTES)
        );

        passwordResetRepository.save(token);

        // Safe local development logging & SMTP check
        if (mailHost != null && !mailHost.isBlank()) {
            log.info("Sending password reset verification email via host {} to {}", mailHost, email);
            // External SMTP integration hook
        } else {
            log.info("[DEV MODE] Password Reset Verification Code for {}: [{}] (Expires in 15 mins)", email, code);
        }

        return code;
    }

    @Transactional
    public boolean verifyCode(String email, String code) {
        User user = userRepository.findByEmail(email != null ? email.trim() : "")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid email or verification request"));

        PasswordResetToken token = passwordResetRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No active reset code found for this email"));

        if (token.getUsed()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Verification code has already been used");
        }

        if (LocalDateTime.now().isAfter(token.getExpiresAt())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Verification code has expired. Please request a new code");
        }

        if (token.getAttempts() >= MAX_ATTEMPTS) {
            token.setUsed(true);
            passwordResetRepository.save(token);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many failed attempts. Please request a new verification code");
        }

        boolean valid = passwordEncoder.matches(code != null ? code.trim() : "", token.getCodeHash());
        if (!valid) {
            token.setAttempts(token.getAttempts() + 1);
            passwordResetRepository.save(token);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid verification code");
        }

        return true;
    }

    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        verifyCode(email, code);

        User user = userRepository.findByEmail(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        PasswordResetToken token = passwordResetRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No active reset request"));

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        token.setUsed(true);
        passwordResetRepository.save(token);

        log.info("Password successfully updated for user {}", user.getEmail());
    }
}
