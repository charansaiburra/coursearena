package com.coursearena.arenapro;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.coursearena.arenapro.dto.ArenaProCourseResponse;
import com.coursearena.arenapro.dto.ArenaProEnrollmentResponse;
import com.coursearena.arenapro.dto.ArenaProSessionResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/arenapro")
@Tag(name = "ArenaPro", description = "ArenaPro Live Cohorts and Sessions management")
public class ArenaProController {

    private final ArenaProService arenaProService;

    public ArenaProController(ArenaProService arenaProService) {
        this.arenaProService = arenaProService;
    }

    @Operation(summary = "Get all published ArenaPro courses")
    @GetMapping("/courses")
    public List<ArenaProCourseResponse> getAllCourses(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return arenaProService.getAllCourses(email);
    }

    @Operation(summary = "Get ArenaPro course details by slug")
    @GetMapping("/courses/{slug}")
    public ArenaProCourseResponse getCourseBySlug(@PathVariable String slug, Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return arenaProService.getCourseBySlug(slug, email);
    }

    @Operation(summary = "Get public session schedule for an ArenaPro course")
    @GetMapping("/courses/{slug}/sessions")
    public List<ArenaProSessionResponse> getPublicCourseSessions(@PathVariable String slug) {
        return arenaProService.getPublicCourseSessions(slug);
    }

    @Operation(summary = "Register student for an ArenaPro course", security = @SecurityRequirement(name = "bearerAuth"))
    @PostMapping("/courses/{slug}/enroll")
    @ResponseStatus(HttpStatus.CREATED)
    public ArenaProEnrollmentResponse enrollInCourse(Authentication authentication, @PathVariable String slug) {
        return arenaProService.enrollUser(authentication.getName(), slug);
    }

    @Operation(summary = "Unenroll student from an ArenaPro course", security = @SecurityRequirement(name = "bearerAuth"))
    @DeleteMapping("/courses/{slug}/enroll")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unenrollFromCourse(Authentication authentication, @PathVariable String slug) {
        arenaProService.unenrollUser(authentication.getName(), slug);
    }

    @Operation(summary = "Get current student's registered ArenaPro courses", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/my-courses")
    public List<ArenaProEnrollmentResponse> getMyCourses(Authentication authentication) {
        return arenaProService.getUserEnrollments(authentication.getName());
    }

    @Operation(summary = "Get private session details with meeting links for registered student", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/my-courses/{slug}/sessions")
    public List<ArenaProSessionResponse> getMyCourseSessions(Authentication authentication, @PathVariable String slug) {
        return arenaProService.getUserCourseSessions(authentication.getName(), slug);
    }
}
