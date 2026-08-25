package com.coursearena.ai.dto;

public class AiContext {
    private String courseSlug;
    private String courseTitle;
    private String lessonTitle;
    private String lessonContent;
    private String codeSnippet;
    private String language;
    private String errorMessage;
    private String sqlQuery;
    private String interviewQuestion;
    private String mode; // e.g. "LESSON", "COMPILER", "SQL", "PRACTICE", "CAREER", "ASSESSMENT"

    public AiContext() {}

    public String getCourseSlug() { return courseSlug; }
    public void setCourseSlug(String courseSlug) { this.courseSlug = courseSlug; }

    public String getCourseTitle() { return courseTitle; }
    public void setCourseTitle(String courseTitle) { this.courseTitle = courseTitle; }

    public String getLessonTitle() { return lessonTitle; }
    public void setLessonTitle(String lessonTitle) { this.lessonTitle = lessonTitle; }

    public String getLessonContent() { return lessonContent; }
    public void setLessonContent(String lessonContent) { this.lessonContent = lessonContent; }

    public String getCodeSnippet() { return codeSnippet; }
    public void setCodeSnippet(String codeSnippet) { this.codeSnippet = codeSnippet; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public String getSqlQuery() { return sqlQuery; }
    public void setSqlQuery(String sqlQuery) { this.sqlQuery = sqlQuery; }

    public String getInterviewQuestion() { return interviewQuestion; }
    public void setInterviewQuestion(String interviewQuestion) { this.interviewQuestion = interviewQuestion; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }
}
