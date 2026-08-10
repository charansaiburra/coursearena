package com.coursearena.course;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "thumbnail_url")
    private String thumbnailUrl;

    @Column(name = "is_published", nullable = false)
    private Boolean published = true;

    @Column(name = "category")
    private String category;

    @Column(name = "difficulty")
    private String difficulty;

    public Course() {
    }

    public Course(String title, String slug, String description, String thumbnailUrl, Boolean published, String category, String difficulty) {
        this.title = title;
        this.slug = slug;
        this.description = description;
        this.thumbnailUrl = thumbnailUrl;
        this.published = published != null ? published : true;
        this.category = category != null ? category : "Programming";
        this.difficulty = difficulty != null ? difficulty : "Beginner";
    }

    public static CourseBuilder builder() {
        return new CourseBuilder();
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getSlug() {
        return title != null && slug == null ? title.toLowerCase().replace(" ", "-") : slug;
    }

    public String getDescription() {
        return description;
    }

    public String getThumbnailUrl() {
        return thumbnailUrl;
    }

    public Boolean getPublished() {
        return published;
    }

    public String getCategory() {
        return category != null ? category : "Programming";
    }

    public String getDifficulty() {
        return difficulty != null ? difficulty : "Beginner";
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

    public void setPublished(Boolean published) {
        this.published = published;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public static class CourseBuilder {
        private Long id;
        private String title;
        private String slug;
        private String description;
        private String thumbnailUrl;
        private Boolean published = true;
        private String category = "Programming";
        private String difficulty = "Beginner";

        public CourseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public CourseBuilder title(String title) {
            this.title = title;
            return this;
        }

        public CourseBuilder slug(String slug) {
            this.slug = slug;
            return this;
        }

        public CourseBuilder description(String description) {
            this.description = description;
            return this;
        }

        public CourseBuilder thumbnailUrl(String thumbnailUrl) {
            this.thumbnailUrl = thumbnailUrl;
            return this;
        }

        public CourseBuilder published(Boolean published) {
            this.published = published;
            return this;
        }

        public CourseBuilder category(String category) {
            this.category = category;
            return this;
        }

        public CourseBuilder difficulty(String difficulty) {
            this.difficulty = difficulty;
            return this;
        }

        public Course build() {
            return new Course(title, slug, description, thumbnailUrl, published, category, difficulty);
        }
    }
}
