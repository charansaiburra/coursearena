package com.coursearena.practice.sql;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "sql_problems")
public class SqlProblem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(nullable = false, length = 50)
    private String difficulty;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(name = "schema_description", columnDefinition = "TEXT", nullable = false)
    private String schemaDescription;

    @Column(name = "sample_tables", columnDefinition = "TEXT", nullable = false)
    private String sampleTables;

    @Column(name = "expected_task", columnDefinition = "TEXT", nullable = false)
    private String expectedTask;

    @Column(columnDefinition = "TEXT")
    private String hints;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public SqlProblem() {}

    public SqlProblem(String title, String slug, String description, String difficulty, String category,
                      String schemaDescription, String sampleTables, String expectedTask, String hints, String explanation) {
        this.title = title;
        this.slug = slug;
        this.description = description;
        this.difficulty = difficulty;
        this.category = category;
        this.schemaDescription = schemaDescription;
        this.sampleTables = sampleTables;
        this.expectedTask = expectedTask;
        this.hints = hints;
        this.explanation = explanation;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getDescription() { return description; }
    public String getDifficulty() { return difficulty; }
    public String getCategory() { return category; }
    public String getSchemaDescription() { return schemaDescription; }
    public String getSampleTables() { return sampleTables; }
    public String getExpectedTask() { return expectedTask; }
    public String getHints() { return hints; }
    public String getExplanation() { return explanation; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setSlug(String slug) { this.slug = slug; }
    public void setDescription(String description) { this.description = description; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public void setCategory(String category) { this.category = category; }
    public void setSchemaDescription(String schemaDescription) { this.schemaDescription = schemaDescription; }
    public void setSampleTables(String sampleTables) { this.sampleTables = sampleTables; }
    public void setExpectedTask(String expectedTask) { this.expectedTask = expectedTask; }
    public void setHints(String hints) { this.hints = hints; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
}
