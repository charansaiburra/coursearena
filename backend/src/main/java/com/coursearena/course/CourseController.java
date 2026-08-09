package com.coursearena.course;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.coursearena.course.dto.CourseResponse;
import com.coursearena.course.dto.CreateCourseRequest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/courses")
@Tag(name = "Courses", description = "Course catalog operations")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @Operation(summary = "List published courses")
    @GetMapping
    public List<CourseResponse> listCourses() {
        return courseService.findPublishedCourses();
    }

    @Operation(summary = "Get a course by slug")
    @GetMapping("/{slug}")
    public CourseResponse getCourse(@PathVariable String slug) {
        return courseService.findBySlug(slug);
    }

    @Operation(summary = "Create a course")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse createCourse(@Valid @RequestBody CreateCourseRequest request) {
        return courseService.createCourse(request);
    }
}
