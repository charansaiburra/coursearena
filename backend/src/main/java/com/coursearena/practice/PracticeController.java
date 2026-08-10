package com.coursearena.practice;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.practice.coding.CodingProblem;
import com.coursearena.practice.dto.CodingExecutionRequest;
import com.coursearena.practice.dto.CodingExecutionResponse;
import com.coursearena.practice.dto.PracticeStatsResponse;
import com.coursearena.practice.dto.SqlExecutionRequest;
import com.coursearena.practice.dto.SqlExecutionResponse;
import com.coursearena.practice.mcq.McqQuestion;
import com.coursearena.practice.sql.SqlProblem;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/practice")
@Tag(name = "Practice Arena", description = "Coding problem execution, SQL execution, MCQs, and statistics")
public class PracticeController {

    private final PracticeService practiceService;

    public PracticeController(PracticeService practiceService) {
        this.practiceService = practiceService;
    }

    @Operation(summary = "Get all coding problems")
    @GetMapping("/coding")
    public List<CodingProblem> getCodingProblems() {
        return practiceService.findAllCodingProblems();
    }

    @Operation(summary = "Get coding problem by slug")
    @GetMapping("/coding/{slug}")
    public CodingProblem getCodingProblemBySlug(@PathVariable String slug) {
        return practiceService.findCodingProblemBySlug(slug);
    }

    @Operation(summary = "Run visible test cases for a coding problem")
    @PostMapping("/coding/{slug}/run")
    public CodingExecutionResponse runCodingProblem(@PathVariable String slug,
                                                    @Valid @RequestBody CodingExecutionRequest request) {
        return practiceService.runCodingProblem(slug, request);
    }

    @Operation(summary = "Submit solution for a coding problem")
    @PostMapping("/coding/{slug}/submit")
    public CodingExecutionResponse submitCodingProblem(@PathVariable String slug,
                                                       Principal principal,
                                                       @Valid @RequestBody CodingExecutionRequest request) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required to submit coding solutions");
        }
        return practiceService.submitCodingProblem(slug, principal.getName(), request);
    }

    @Operation(summary = "Get all SQL problems")
    @GetMapping("/sql")
    public List<SqlProblem> getSqlProblems() {
        return practiceService.findAllSqlProblems();
    }

    @Operation(summary = "Get SQL problem by slug")
    @GetMapping("/sql/{slug}")
    public SqlProblem getSqlProblemBySlug(@PathVariable String slug) {
        return practiceService.findSqlProblemBySlug(slug);
    }

    @Operation(summary = "Execute SQL query for a problem")
    @PostMapping("/sql/{slug}/execute")
    public SqlExecutionResponse executeSqlQuery(@PathVariable String slug,
                                                Principal principal,
                                                @Valid @RequestBody SqlExecutionRequest request) {
        String email = principal != null ? principal.getName() : null;
        return practiceService.executeSqlQuery(slug, email, request);
    }

    @Operation(summary = "Get all MCQ questions")
    @GetMapping("/mcq")
    public List<McqQuestion> getMcqQuestions() {
        return practiceService.findAllMcqQuestions();
    }

    @Operation(summary = "Get user practice stats")
    @GetMapping("/stats")
    public PracticeStatsResponse getPracticeStats(Principal principal) {
        if (principal == null) {
            return new PracticeStatsResponse(0, 0, 0, 0.0);
        }
        return practiceService.getUserPracticeStats(principal.getName());
    }
}
