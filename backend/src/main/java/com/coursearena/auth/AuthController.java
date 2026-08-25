package com.coursearena.auth;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.auth.dto.AuthResponse;
import com.coursearena.auth.dto.LoginRequest;
import com.coursearena.auth.dto.RegisterRequest;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import com.coursearena.auth.dto.ForgotPasswordRequest;
import com.coursearena.auth.dto.ResetPasswordRequest;
import com.coursearena.auth.dto.VerifyResetCodeRequest;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Authentication and current-user operations")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final PasswordResetService passwordResetService;

    public AuthController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService,
                          AuthenticationManager authenticationManager,
                          PasswordResetService passwordResetService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        if (Boolean.FALSE.equals(request.agreeToTerms())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You must accept the Terms & Conditions and Privacy Policy to register");
        }

        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = User.builder()
                .name(request.name())
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .active(true)
                .build();

        try {
            userRepository.save(user);
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        String token = jwtService.generateToken(user.getEmail(), Map.of("name", user.getName()));
        return new AuthResponse(token, "Bearer", user.getEmail(), user.getName());
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.password())
            );
        } catch (AuthenticationException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        String token = jwtService.generateToken(user.getEmail(), Map.of("name", user.getName()));
        return new AuthResponse(token, "Bearer", user.getEmail(), user.getName());
    }

    @Operation(summary = "Request password reset verification code")
    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.requestResetCode(request.email());
        return Map.of("message", "If an account exists with this email, a 6-digit verification code has been sent.");
    }

    @Operation(summary = "Verify password reset 6-digit code")
    @PostMapping("/verify-reset-code")
    public Map<String, Object> verifyResetCode(@Valid @RequestBody VerifyResetCodeRequest request) {
        boolean valid = passwordResetService.verifyCode(request.email(), request.code());
        return Map.of("valid", valid, "message", "Verification code confirmed successfully.");
    }

    @Operation(summary = "Reset user password with verification code")
    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request.email(), request.code(), request.newPassword());
        return Map.of("message", "Your password has been updated successfully. Please sign in with your new password.");
    }

    @Operation(summary = "Get current authenticated user", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/me")
    public AuthResponse currentUser(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return new AuthResponse(null, "Bearer", user.getEmail(), user.getName());
    }
}
