
package com.example.usermanagement.model;

import java.time.LocalDateTime;

public class Course {

    private Long id;
    private String userId;
    private String courseName;
    private String description;
    private String duration;
    private String category;
    private LocalDateTime createdAt;

    public Course() {}

    public Course(Long id, String userId, String courseName,
                  String description, String duration,
                  String category, LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.courseName = courseName;
        this.description = description;
        this.duration = duration;
        this.category = category;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getDescription() { return description; }
    public void setDescription(String description) {
        this.description = description;
    }

    public String getDuration() { return duration; }
    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) {
        this.category = category;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
