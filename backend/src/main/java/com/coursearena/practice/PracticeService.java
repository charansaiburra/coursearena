package com.coursearena.practice;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coursearena.practice.coding.CodingProblem;
import com.coursearena.practice.coding.CodingProblemRepository;
import com.coursearena.practice.coding.CodingSubmission;
import com.coursearena.practice.coding.CodingSubmissionRepository;
import com.coursearena.practice.coding.CodingTestCase;
import com.coursearena.practice.coding.CodingTestCaseRepository;
import com.coursearena.practice.coding.DockerCodeExecutionService;
import com.coursearena.practice.dto.CodingExecutionRequest;
import com.coursearena.practice.dto.CodingExecutionResponse;
import com.coursearena.practice.dto.PracticeStatsResponse;
import com.coursearena.practice.dto.SqlExecutionRequest;
import com.coursearena.practice.dto.SqlExecutionResponse;
import com.coursearena.practice.mcq.McqQuestion;
import com.coursearena.practice.mcq.McqQuestionRepository;
import com.coursearena.practice.quiz.QuizAttempt;
import com.coursearena.practice.quiz.QuizAttemptRepository;
import com.coursearena.practice.sql.SqlExecutionService;
import com.coursearena.practice.sql.SqlProblem;
import com.coursearena.practice.sql.SqlProblemRepository;
import com.coursearena.practice.sql.SqlSubmission;
import com.coursearena.practice.sql.SqlSubmissionRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class PracticeService {

    private final CodingProblemRepository codingProblemRepository;
    private final CodingTestCaseRepository codingTestCaseRepository;
    private final CodingSubmissionRepository codingSubmissionRepository;
    private final SqlProblemRepository sqlProblemRepository;
    private final SqlSubmissionRepository sqlSubmissionRepository;
    private final McqQuestionRepository mcqQuestionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;
    private final DockerCodeExecutionService dockerCodeExecutionService;
    private final SqlExecutionService sqlExecutionService;

    public PracticeService(CodingProblemRepository codingProblemRepository,
                           CodingTestCaseRepository codingTestCaseRepository,
                           CodingSubmissionRepository codingSubmissionRepository,
                           SqlProblemRepository sqlProblemRepository,
                           SqlSubmissionRepository sqlSubmissionRepository,
                           McqQuestionRepository mcqQuestionRepository,
                           QuizAttemptRepository quizAttemptRepository,
                           UserRepository userRepository,
                           DockerCodeExecutionService dockerCodeExecutionService,
                           SqlExecutionService sqlExecutionService) {
        this.codingProblemRepository = codingProblemRepository;
        this.codingTestCaseRepository = codingTestCaseRepository;
        this.codingSubmissionRepository = codingSubmissionRepository;
        this.sqlProblemRepository = sqlProblemRepository;
        this.sqlSubmissionRepository = sqlSubmissionRepository;
        this.mcqQuestionRepository = mcqQuestionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userRepository = userRepository;
        this.dockerCodeExecutionService = dockerCodeExecutionService;
        this.sqlExecutionService = sqlExecutionService;
    }

    @Transactional(readOnly = true)
    public List<CodingProblem> findAllCodingProblems() {
        return codingProblemRepository.findAll();
    }

    @Transactional(readOnly = true)
    public CodingProblem findCodingProblemBySlug(String slug) {
        return codingProblemRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Coding problem not found"));
    }

    @Transactional(readOnly = true)
    public List<CodingTestCase> findVisibleTestCases(String slug) {
        CodingProblem problem = findCodingProblemBySlug(slug);
        return codingTestCaseRepository.findByProblemAndIsHiddenFalse(problem);
    }

    @Transactional
    public CodingExecutionResponse runCodingProblem(String slug, CodingExecutionRequest request) {
        CodingProblem problem = findCodingProblemBySlug(slug);
        List<CodingTestCase> visibleCases = codingTestCaseRepository.findByProblemAndIsHiddenFalse(problem);
        // If no test cases exist in DB, create default visible test case
        if (visibleCases.isEmpty()) {
            visibleCases = List.of(new CodingTestCase(problem, problem.getSampleInput(), problem.getSampleOutput(), false));
        }

        return dockerCodeExecutionService.executeCode(request.language(), request.code(), visibleCases, false);
    }

    @Transactional
    public CodingExecutionResponse submitCodingProblem(String slug, String userEmail, CodingExecutionRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        CodingProblem problem = findCodingProblemBySlug(slug);
        List<CodingTestCase> allCases = codingTestCaseRepository.findByProblem(problem);

        if (allCases.isEmpty()) {
            allCases = List.of(new CodingTestCase(problem, problem.getSampleInput(), problem.getSampleOutput(), false));
        }

        CodingExecutionResponse response = dockerCodeExecutionService.executeCode(request.language(), request.code(), allCases, true);

        // Save submission history
        CodingSubmission submission = new CodingSubmission(
                user,
                problem,
                request.language(),
                request.code(),
                response.status(),
                response.testCasesPassed(),
                response.totalTestCases(),
                response.executionTimeMs()
        );
        codingSubmissionRepository.save(submission);

        return response;
    }

    @Transactional(readOnly = true)
    public List<SqlProblem> findAllSqlProblems() {
        return sqlProblemRepository.findAll();
    }

    @Transactional(readOnly = true)
    public SqlProblem findSqlProblemBySlug(String slug) {
        return sqlProblemRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("SQL problem not found"));
    }

    @Transactional
    public SqlExecutionResponse executeSqlQuery(String slug, String userEmail, SqlExecutionRequest request) {
        SqlProblem problem = findSqlProblemBySlug(slug);
        SqlExecutionResponse response = sqlExecutionService.executeSqlQuery(request.query(), problem);

        if (userEmail != null) {
            userRepository.findByEmail(userEmail).ifPresent(user -> {
                SqlSubmission submission = new SqlSubmission(
                        user,
                        problem,
                        request.query(),
                        response.status(),
                        response.executionTimeMs()
                );
                sqlSubmissionRepository.save(submission);
            });
        }

        return response;
    }

    @Transactional(readOnly = true)
    public List<McqQuestion> findAllMcqQuestions() {
        return mcqQuestionRepository.findAll();
    }

    @Transactional(readOnly = true)
    public PracticeStatsResponse getUserPracticeStats(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        long codingAttempted = codingSubmissionRepository.countByUser(user);
        long codingSolved = codingSubmissionRepository.countByUserAndStatus(user, "ACCEPTED");

        long sqlAttempted = sqlSubmissionRepository.countByUser(user);
        long sqlSolved = sqlSubmissionRepository.countByUserAndStatus(user, "CORRECT");

        List<QuizAttempt> attempts = quizAttemptRepository.findByUserOrderByCompletedAtDesc(user);
        long attemptsCount = attempts.size();
        double avgScore = 0.0;

        if (attemptsCount > 0) {
            double totalPct = 0.0;
            for (QuizAttempt attempt : attempts) {
                if (attempt.getTotalQuestions() > 0) {
                    totalPct += ((double) attempt.getScore() / attempt.getTotalQuestions()) * 100.0;
                }
            }
            avgScore = totalPct / attemptsCount;
        }

        return new PracticeStatsResponse(
                codingAttempted + sqlAttempted,
                codingSolved + sqlSolved,
                attemptsCount,
                Math.round(avgScore * 10.0) / 10.0
        );
    }
}
