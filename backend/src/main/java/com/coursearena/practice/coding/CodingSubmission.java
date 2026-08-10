package com.coursearena.practice.coding;

import java.time.LocalDateTime;

import com.coursearena.user.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "coding_submissions")
public class CodingSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private CodingProblem problem;

    @Column(nullable = false, length = 50)
    private String language;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String code;

    @Column(nullable = false, length = 50)
    private String status; // ACCEPTED, WRONG_ANSWER, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, DOCKER_REQUIRED

    @Column(name = "test_cases_passed", nullable = false)
    private Integer testCasesPassed;

    @Column(name = "total_test_cases", nullable = false)
    private Integer totalTestCases;

    @Column(name = "execution_time_ms")
    private Long executionTimeMs;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    public CodingSubmission() {}

    public CodingSubmission(User user, CodingProblem problem, String language, String code,
                            String status, Integer testCasesPassed, Integer totalTestCases, Long executionTimeMs) {
        this.user = user;
        this.problem = problem;
        this.language = language;
        this.code = code;
        this.status = status;
        this.testCasesPassed = testCasesPassed;
        this.totalTestCases = totalTestCases;
        this.executionTimeMs = executionTimeMs;
    }

    @PrePersist
    protected void onCreate() {
        if (submittedAt == null) {
            submittedAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public CodingProblem getProblem() { return problem; }
    public String getLanguage() { return language; }
    public String getCode() { return code; }
    public String getStatus() { return status; }
    public Integer getTestCasesPassed() { return testCasesPassed; }
    public Integer getTotalTestCases() { return totalTestCases; }
    public Long getExecutionTimeMs() { return executionTimeMs; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }

    public void setId(Long id) { this.id = id; }
    public void setUser(User user) { this.user = user; }
    public void setProblem(CodingProblem problem) { this.problem = problem; }
    public void setLanguage(String language) { this.language = language; }
    public void setCode(String code) { this.code = code; }
    public void setStatus(String status) { this.status = status; }
    public void setTestCasesPassed(Integer testCasesPassed) { this.testCasesPassed = testCasesPassed; }
    public void setTotalTestCases(Integer totalTestCases) { this.totalTestCases = totalTestCases; }
    public void setExecutionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; }
}
