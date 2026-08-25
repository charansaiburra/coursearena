package com.coursearena.arenapro;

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
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "arenapro_enrollments", uniqueConstraints = {
        @UniqueConstraint(name = "uk_arenapro_enrollments_user_course", columnNames = {"user_id", "arenapro_course_id"})
})
public class ArenaProEnrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "arenapro_course_id", nullable = false)
    private ArenaProCourse arenaProCourse;

    @Column(name = "enrolled_at", nullable = false)
    private LocalDateTime enrolledAt = LocalDateTime.now();

    @Column(nullable = false, length = 30)
    private String status = "ACTIVE";

    public ArenaProEnrollment() {
    }

    public ArenaProEnrollment(User user, ArenaProCourse arenaProCourse) {
        this.user = user;
        this.arenaProCourse = arenaProCourse;
        this.enrolledAt = LocalDateTime.now();
        this.status = "ACTIVE";
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public ArenaProCourse getArenaProCourse() {
        return arenaProCourse;
    }

    public void setArenaProCourse(ArenaProCourse arenaProCourse) {
        this.arenaProCourse = arenaProCourse;
    }

    public LocalDateTime getEnrolledAt() {
        return enrolledAt;
    }

    public void setEnrolledAt(LocalDateTime enrolledAt) {
        this.enrolledAt = enrolledAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
