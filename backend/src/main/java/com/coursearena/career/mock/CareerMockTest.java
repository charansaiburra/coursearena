package com.coursearena.career.mock;

import java.util.ArrayList;
import java.util.List;

import com.coursearena.career.question.CareerQuestion;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "career_mock_tests")
public class CareerMockTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, unique = true, length = 150)
    private String slug;

    @Column(name = "test_type", nullable = false, length = 50)
    private String testType; // Aptitude, Technical, FullPlacement

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "total_questions", nullable = false)
    private Integer totalQuestions;

    @ManyToMany
    @JoinTable(
        name = "career_mock_test_questions",
        joinColumns = @JoinColumn(name = "mock_test_id"),
        inverseJoinColumns = @JoinColumn(name = "question_id")
    )
    private List<CareerQuestion> questions = new ArrayList<>();

    public CareerMockTest() {}

    public CareerMockTest(String title, String slug, String testType, Integer durationMinutes, String description, Integer totalQuestions) {
        this.title = title;
        this.slug = slug;
        this.testType = testType;
        this.durationMinutes = durationMinutes;
        this.description = description;
        this.totalQuestions = totalQuestions;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getTestType() { return testType; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public String getDescription() { return description; }
    public Integer getTotalQuestions() { return totalQuestions; }
    public List<CareerQuestion> getQuestions() { return questions; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setSlug(String slug) { this.slug = slug; }
    public void setTestType(String testType) { this.testType = testType; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public void setDescription(String description) { this.description = description; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
    public void setQuestions(List<CareerQuestion> questions) { this.questions = questions; }
}
