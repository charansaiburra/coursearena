package com.coursearena.dashboard.dto;

import java.util.List;

public class DashboardResponse {
    private UserSummaryResponse user;
    private int totalEnrolledCourses;
    private int totalCompletedLessons;
    private List<DashboardCourseProgressItem> enrolledCourses;

    public DashboardResponse() {
    }

    public DashboardResponse(UserSummaryResponse user, int totalEnrolledCourses, int totalCompletedLessons, List<DashboardCourseProgressItem> enrolledCourses) {
        this.user = user;
        this.totalEnrolledCourses = totalEnrolledCourses;
        this.totalCompletedLessons = totalCompletedLessons;
        this.enrolledCourses = enrolledCourses;
    }

    public UserSummaryResponse getUser() {
        return user;
    }

    public int getTotalEnrolledCourses() {
        return totalEnrolledCourses;
    }

    public int getTotalCompletedLessons() {
        return totalCompletedLessons;
    }

    public List<DashboardCourseProgressItem> getEnrolledCourses() {
        return enrolledCourses;
    }

    public void setUser(UserSummaryResponse user) {
        this.user = user;
    }

    public void setTotalEnrolledCourses(int totalEnrolledCourses) {
        this.totalEnrolledCourses = totalEnrolledCourses;
    }

    public void setTotalCompletedLessons(int totalCompletedLessons) {
        this.totalCompletedLessons = totalCompletedLessons;
    }

    public void setEnrolledCourses(List<DashboardCourseProgressItem> enrolledCourses) {
        this.enrolledCourses = enrolledCourses;
    }
}
