package com.coursearena.practice;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.practice.dto.QuizAttemptRequest;
import com.coursearena.practice.dto.QuizAttemptResponse;
import com.coursearena.practice.quiz.Quiz;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/quizzes")
@Tag(name = "Quiz Practice", description = "Course quizzes and assessment attempt submissions")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @Operation(summary = "Get all available quizzes")
    @GetMapping
    public List<Quiz> getQuizzes(@RequestParam(required = false) String courseSlug) {
        if (courseSlug != null && !courseSlug.isEmpty()) {
            Quiz quiz = quizService.findQuizByCourseSlug(courseSlug);
            return quiz != null ? List.of(quiz) : List.of();
        }
        return quizService.findAllQuizzes();
    }

    @Operation(summary = "Get a quiz by ID")
    @GetMapping("/{id}")
    public Quiz getQuizById(@PathVariable Long id) {
        return quizService.findQuizById(id);
    }

    @Operation(summary = "Get user's latest attempt for a specific course assessment")
    @GetMapping("/course/{courseSlug}/my-latest-attempt")
    public QuizAttemptResponse getLatestCourseAttempt(@PathVariable String courseSlug, Principal principal) {
        if (principal == null) {
            return null;
        }
        return quizService.getLatestAttemptForCourse(courseSlug, principal.getName());
    }

    @Operation(summary = "Submit a quiz attempt")
    @PostMapping("/{id}/attempt")
    @ResponseStatus(HttpStatus.CREATED)
    public QuizAttemptResponse submitQuizAttempt(@PathVariable Long id,
                                                 Principal principal,
                                                 @Valid @RequestBody QuizAttemptRequest request) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required to submit quiz attempt");
        }
        return quizService.submitQuizAttempt(id, principal.getName(), request);
    }
}
