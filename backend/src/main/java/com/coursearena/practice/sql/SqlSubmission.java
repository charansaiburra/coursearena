package com.coursearena.practice.sql;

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
@Table(name = "sql_submissions")
public class SqlSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private SqlProblem problem;

    @Column(name = "query_text", columnDefinition = "TEXT", nullable = false)
    private String queryText;

    @Column(nullable = false, length = 50)
    private String status; // CORRECT, WRONG_ANSWER, SQL_ERROR, TIME_LIMIT_EXCEEDED, FORBIDDEN_STATEMENT

    @Column(name = "execution_time_ms")
    private Long executionTimeMs;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    public SqlSubmission() {}

    public SqlSubmission(User user, SqlProblem problem, String queryText, String status, Long executionTimeMs) {
        this.user = user;
        this.problem = problem;
        this.queryText = queryText;
        this.status = status;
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
    public SqlProblem getProblem() { return problem; }
    public String getQueryText() { return queryText; }
    public String getStatus() { return status; }
    public Long getExecutionTimeMs() { return executionTimeMs; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }

    public void setId(Long id) { this.id = id; }
    public void setUser(User user) { this.user = user; }
    public void setProblem(SqlProblem problem) { this.problem = problem; }
    public void setQueryText(String queryText) { this.queryText = queryText; }
    public void setStatus(String status) { this.status = status; }
    public void setExecutionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; }
}
