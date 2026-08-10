package com.coursearena.practice.coding;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "coding_test_cases")
public class CodingTestCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    @JsonIgnore
    private CodingProblem problem;

    @Column(name = "input_data", columnDefinition = "TEXT", nullable = false)
    private String inputData;

    @Column(name = "expected_output", columnDefinition = "TEXT", nullable = false)
    private String expectedOutput;

    @Column(name = "is_hidden", nullable = false)
    private Boolean isHidden;

    public CodingTestCase() {}

    public CodingTestCase(CodingProblem problem, String inputData, String expectedOutput, Boolean isHidden) {
        this.problem = problem;
        this.inputData = inputData;
        this.expectedOutput = expectedOutput;
        this.isHidden = isHidden;
    }

    public Long getId() { return id; }
    public CodingProblem getProblem() { return problem; }
    public String getInputData() { return inputData; }
    public String getExpectedOutput() { return expectedOutput; }
    public Boolean getIsHidden() { return isHidden; }

    public void setId(Long id) { this.id = id; }
    public void setProblem(CodingProblem problem) { this.problem = problem; }
    public void setInputData(String inputData) { this.inputData = inputData; }
    public void setExpectedOutput(String expectedOutput) { this.expectedOutput = expectedOutput; }
    public void setIsHidden(Boolean isHidden) { this.isHidden = isHidden; }
}
