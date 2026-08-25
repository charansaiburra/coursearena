package com.coursearena.career;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.career.dto.CareerAttemptRequest;
import com.coursearena.career.dto.CareerAttemptResponse;
import com.coursearena.career.dto.CareerProgressResponse;
import com.coursearena.career.mock.CareerMockTest;
import com.coursearena.career.question.CareerQuestion;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/career")
@Tag(name = "Career Arena", description = "Interview & placement preparation, mock tests, and career progress")
public class CareerController {

    private final CareerService careerService;

    public CareerController(CareerService careerService) {
        this.careerService = careerService;
    }

    @Operation(summary = "Get career questions with category, topic, difficulty, and search filters")
    @GetMapping("/questions")
    public List<CareerQuestion> getQuestions(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String search) {
        return careerService.findQuestions(category, topic, difficulty, search);
    }

    @Operation(summary = "Get career questions by company track")
    @GetMapping("/questions/company/{companyTrack}")
    public List<CareerQuestion> getQuestionsByCompanyTrack(@PathVariable String companyTrack) {
        return careerService.findQuestionsByCompanyTrack(companyTrack);
    }

    @Operation(summary = "Get career mock tests with test type filter")
    @GetMapping("/mock-tests")
    public List<CareerMockTest> getMockTests(@RequestParam(required = false) String testType) {
        return careerService.findMockTests(testType);
    }

    @Operation(summary = "Get career mock test by slug")
    @GetMapping("/mock-tests/{slug}")
    public CareerMockTest getMockTestBySlug(@PathVariable String slug) {
        return careerService.findMockTestBySlug(slug);
    }

    @Operation(summary = "Submit mock test attempt")
    @PostMapping("/mock-tests/{slug}/attempt")
    public CareerAttemptResponse submitMockTest(@PathVariable String slug,
                                                Principal principal,
                                                @Valid @RequestBody CareerAttemptRequest request) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required to submit mock test attempts");
        }
        return careerService.submitMockTest(slug, principal.getName(), request);
    }

    @Operation(summary = "Get authenticated user career progress")
    @GetMapping("/progress")
    public CareerProgressResponse getCareerProgress(Principal principal) {
        if (principal == null) {
            return new CareerProgressResponse(0, 0, 0.0, 0.0, List.of(), List.of(), List.of());
        }
        return careerService.getCareerProgress(principal.getName());
    }
}
