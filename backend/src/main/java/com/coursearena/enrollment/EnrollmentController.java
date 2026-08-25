package com.coursearena.enrollment;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.coursearena.enrollment.dto.CreateEnrollmentRequest;
import com.coursearena.enrollment.dto.EnrollmentResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/enrollments")
@Tag(name = "Enrollments", description = "Course enrollment operations")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @Operation(summary = "List enrollments for the current user", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping
    public List<EnrollmentResponse> listUserEnrollments(Authentication authentication) {
        return enrollmentService.getEnrollmentsForUser(authentication.getName());
    }

    @Operation(summary = "Enroll the current user in a course", security = @SecurityRequirement(name = "bearerAuth"))
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EnrollmentResponse enrollInCourse(Authentication authentication,
                                             @Valid @RequestBody CreateEnrollmentRequest request) {
        return enrollmentService.enrollUser(authentication.getName(), request);
    }

    @Operation(summary = "Unenroll the current user from a course", security = @SecurityRequirement(name = "bearerAuth"))
    @DeleteMapping("/course/{courseSlug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unenrollFromCourse(Authentication authentication, @PathVariable String courseSlug) {
        enrollmentService.unenrollUser(authentication.getName(), courseSlug);
    }
}
