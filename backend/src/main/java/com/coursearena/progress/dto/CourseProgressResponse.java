package com.coursearena.progress.dto;

import java.util.List;

public class CourseProgressResponse {

    private String courseSlug;
    private String courseTitle;
    private int totalLessons;
    private int completedLessons;
    private double completionPercentage;
    private List<Long> completedLessonIds;

    public CourseProgressResponse() {
    }

    public CourseProgressResponse(String courseSlug, String courseTitle, int totalLessons, int completedLessons, double completionPercentage, List<Long> completedLessonIds) {
        this.courseSlug = courseSlug;
        this.courseTitle = courseTitle;
        this.totalLessons = totalLessons;
        this.completedLessons = completedLessons;
        this.completionPercentage = completionPercentage;
        this.completedLessonIds = completedLessonIds;
    }

    public String getCourseSlug() {
        return courseSlug;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public int getTotalLessons() {
        return totalLessons;
    }

    public int getCompletedLessons() {
        return completedLessons;
    }

    public double getCompletionPercentage() {
        return completionPercentage;
    }

    public List<Long> getCompletedLessonIds() {
        return completedLessonIds;
    }

    public void setCourseSlug(String courseSlug) {
        this.courseSlug = courseSlug;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public void setTotalLessons(int totalLessons) {
        this.totalLessons = totalLessons;
    }

    public void setCompletedLessons(int completedLessons) {
        this.completedLessons = completedLessons;
    }

    public void setCompletionPercentage(double completionPercentage) {
        this.completionPercentage = completionPercentage;
    }

    public void setCompletedLessonIds(List<Long> completedLessonIds) {
        this.completedLessonIds = completedLessonIds;
    }
}
