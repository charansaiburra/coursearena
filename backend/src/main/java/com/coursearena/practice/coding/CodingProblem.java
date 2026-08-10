package com.coursearena.practice.coding;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "coding_problems")
public class CodingProblem {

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

    @Column(name = "constraints_text", columnDefinition = "TEXT")
    private String constraintsText;

    @Column(name = "input_format", columnDefinition = "TEXT")
    private String inputFormat;

    @Column(name = "output_format", columnDefinition = "TEXT")
    private String outputFormat;

    @Column(name = "sample_input", columnDefinition = "TEXT")
    private String sampleInput;

    @Column(name = "sample_output", columnDefinition = "TEXT")
    private String sampleOutput;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "starter_code", columnDefinition = "TEXT")
    private String starterCode;

    @Column(nullable = false, length = 50)
    private String language;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public CodingProblem() {}

    public CodingProblem(String title, String slug, String description, String difficulty, String category,
                         String constraintsText, String inputFormat, String outputFormat,
                         String sampleInput, String sampleOutput, String explanation,
                         String starterCode, String language) {
        this.title = title;
        this.slug = slug;
        this.description = description;
        this.difficulty = difficulty;
        this.category = category;
        this.constraintsText = constraintsText;
        this.inputFormat = inputFormat;
        this.outputFormat = outputFormat;
        this.sampleInput = sampleInput;
        this.sampleOutput = sampleOutput;
        this.explanation = explanation;
        this.starterCode = starterCode;
        this.language = language;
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
    public String getConstraintsText() { return constraintsText; }
    public String getInputFormat() { return inputFormat; }
    public String getOutputFormat() { return outputFormat; }
    public String getSampleInput() { return sampleInput; }
    public String getSampleOutput() { return sampleOutput; }
    public String getExplanation() { return explanation; }
    public String getStarterCode() { return starterCode; }
    public String getLanguage() { return language; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setSlug(String slug) { this.slug = slug; }
    public void setDescription(String description) { this.description = description; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public void setCategory(String category) { this.category = category; }
    public void setConstraintsText(String constraintsText) { this.constraintsText = constraintsText; }
    public void setInputFormat(String inputFormat) { this.inputFormat = inputFormat; }
    public void setOutputFormat(String outputFormat) { this.outputFormat = outputFormat; }
    public void setSampleInput(String sampleInput) { this.sampleInput = sampleInput; }
    public void setSampleOutput(String sampleOutput) { this.sampleOutput = sampleOutput; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public void setStarterCode(String starterCode) { this.starterCode = starterCode; }
    public void setLanguage(String language) { this.language = language; }
}
