package com.coursearena.career.question;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "career_questions")
public class CareerQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String category; // Aptitude, Reasoning, Verbal, CoreCS, Interview, ProjectInterview

    @Column(nullable = false, length = 100)
    private String topic; // Percentages, DBMS, HR, Project Architecture, etc.

    @Column(nullable = false, length = 20)
    private String difficulty; // Easy, Medium, Hard, Beginner, Intermediate, Advanced

    @Column(name = "question_text", columnDefinition = "TEXT", nullable = false)
    private String questionText;

    @Column(name = "option_a", columnDefinition = "TEXT")
    private String optionA;

    @Column(name = "option_b", columnDefinition = "TEXT")
    private String optionB;

    @Column(name = "option_c", columnDefinition = "TEXT")
    private String optionC;

    @Column(name = "option_d", columnDefinition = "TEXT")
    private String optionD;

    @Column(name = "correct_option", length = 10)
    private String correctOption; // A, B, C, D

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "passage_text", columnDefinition = "TEXT")
    private String passageText;

    @Column(name = "company_track", length = 50)
    private String companyTrack; // TCS, Infosys, Amazon, etc.

    @Column(name = "evaluation_criteria", columnDefinition = "TEXT")
    private String evaluationCriteria;

    @Column(name = "answer_structure", columnDefinition = "TEXT")
    private String answerStructure;

    @Column(name = "example_answer", columnDefinition = "TEXT")
    private String exampleAnswer;

    @Column(name = "common_mistakes", columnDefinition = "TEXT")
    private String commonMistakes;

    @Column(name = "follow_up_questions", columnDefinition = "TEXT")
    private String followUpQuestions;

    public CareerQuestion() {}

    public CareerQuestion(String category, String topic, String difficulty, String questionText,
                          String optionA, String optionB, String optionC, String optionD,
                          String correctOption, String explanation, String passageText, String companyTrack) {
        this.category = category;
        this.topic = topic;
        this.difficulty = difficulty;
        this.questionText = questionText;
        this.optionA = optionA;
        this.optionB = optionB;
        this.optionC = optionC;
        this.optionD = optionD;
        this.correctOption = correctOption;
        this.explanation = explanation;
        this.passageText = passageText;
        this.companyTrack = companyTrack;
    }

    public CareerQuestion(String category, String topic, String difficulty, String questionText,
                          String evaluationCriteria, String answerStructure, String exampleAnswer,
                          String commonMistakes, String followUpQuestions, String companyTrack) {
        this.category = category;
        this.topic = topic;
        this.difficulty = difficulty;
        this.questionText = questionText;
        this.evaluationCriteria = evaluationCriteria;
        this.answerStructure = answerStructure;
        this.exampleAnswer = exampleAnswer;
        this.commonMistakes = commonMistakes;
        this.followUpQuestions = followUpQuestions;
        this.companyTrack = companyTrack;
    }

    public Long getId() { return id; }
    public String getCategory() { return category; }
    public String getTopic() { return topic; }
    public String getDifficulty() { return difficulty; }
    public String getQuestionText() { return questionText; }
    public String getOptionA() { return optionA; }
    public String getOptionB() { return optionB; }
    public String getOptionC() { return optionC; }
    public String getOptionD() { return optionD; }
    public String getCorrectOption() { return correctOption; }
    public String getExplanation() { return explanation; }
    public String getPassageText() { return passageText; }
    public String getCompanyTrack() { return companyTrack; }
    public String getEvaluationCriteria() { return evaluationCriteria; }
    public String getAnswerStructure() { return answerStructure; }
    public String getExampleAnswer() { return exampleAnswer; }
    public String getCommonMistakes() { return commonMistakes; }
    public String getFollowUpQuestions() { return followUpQuestions; }

    public void setId(Long id) { this.id = id; }
    public void setCategory(String category) { this.category = category; }
    public void setTopic(String topic) { this.topic = topic; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public void setOptionA(String optionA) { this.optionA = optionA; }
    public void setOptionB(String optionB) { this.optionB = optionB; }
    public void setOptionC(String optionC) { this.optionC = optionC; }
    public void setOptionD(String optionD) { this.optionD = optionD; }
    public void setCorrectOption(String correctOption) { this.correctOption = correctOption; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public void setPassageText(String passageText) { this.passageText = passageText; }
    public void setCompanyTrack(String companyTrack) { this.companyTrack = companyTrack; }
    public void setEvaluationCriteria(String evaluationCriteria) { this.evaluationCriteria = evaluationCriteria; }
    public void setAnswerStructure(String answerStructure) { this.answerStructure = answerStructure; }
    public void setExampleAnswer(String exampleAnswer) { this.exampleAnswer = exampleAnswer; }
    public void setCommonMistakes(String commonMistakes) { this.commonMistakes = commonMistakes; }
    public void setFollowUpQuestions(String followUpQuestions) { this.followUpQuestions = followUpQuestions; }
}
