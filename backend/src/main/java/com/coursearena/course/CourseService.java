package com.coursearena.course;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coursearena.course.dto.CourseResponse;
import com.coursearena.course.dto.CreateCourseRequest;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> findPublishedCourses() {
        return courseRepository.findByPublishedTrueOrderByTitleAsc().stream()
                .map(CourseResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CourseResponse findBySlug(String slug) {
        return courseRepository.findBySlug(slug)
                .map(CourseResponse::fromEntity)
                .orElseThrow(() -> new CourseNotFoundException("Course not found"));
    }

    @Transactional
    public CourseResponse createCourse(CreateCourseRequest request) {
        if (courseRepository.existsBySlug(request.slug())) {
            throw new IllegalArgumentException("Course slug already exists");
        }

        Course course = Course.builder()
                .title(request.title())
                .slug(request.slug())
                .description(request.description())
                .thumbnailUrl(request.thumbnailUrl())
                .published(request.published() != null ? request.published() : true)
                .build();

        return CourseResponse.fromEntity(courseRepository.save(course));
    }
}
