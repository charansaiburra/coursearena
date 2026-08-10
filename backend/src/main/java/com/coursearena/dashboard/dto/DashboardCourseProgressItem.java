package com.coursearena.dashboard.dto;

import java.time.LocalDateTime;

public class DashboardCourseProgressItem {
    private Long id;
    private String title;
    private String slug;
    private String description;
    private String thumbnailUrl;
    private LocalDateTime enrolledAt;
    private int totalLessons;
    private int completedLessons;
    private double completionPercentage;

    public DashboardCourseProgressItem() {
    }

    public DashboardCourseProgressItem(Long id, String title, String slug, String description, String thumbnailUrl, LocalDateTime enrolledAt, int totalLessons, int completedLessons, double completionPercentage) {
        this.id = id;
        this.title = title;
        this.slug = slug;
        this.description = description;
        this.thumbnailUrl = thumbnailUrl;
        this.enrolledAt = enrolledAt;
        this.totalLessons = totalLessons;
        this.completedLessons = completedLessons;
        this.completionPercentage = completionPercentage;
    }

    public Long getId() {
        return id;
    }

    public Long getCourseId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getCourseTitle() {
        return title;
    }

    public String getSlug() {
        return slug;
    }

    public String getCourseSlug() {
        return slug;
    }

    public String getDescription() {
        return description;
    }

    public String getThumbnailUrl() {
        return thumbnailUrl;
    }

    public LocalDateTime getEnrolledAt() {
        return enrolledAt;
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

    public void setId(Long id) {
        this.id = id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setThumbnailUrl(String thumbnailUrl) {
        this.thumbnailUrl = thumbnailUrl;
    }

    public void setEnrolledAt(LocalDateTime enrolledAt) {
        this.enrolledAt = enrolledAt;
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
}
