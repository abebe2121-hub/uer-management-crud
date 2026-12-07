
package com.example.usermanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CourseRequest(

        @NotBlank(message = "Course name is required")
        @Size(max = 150, message = "Course name cannot exceed 150 characters")
        String courseName,

        String description,

        @Size(max = 50, message = "Duration cannot exceed 50 characters")
        String duration,

        @Size(max = 100, message = "Category cannot exceed 100 characters")
        String category

) {}
