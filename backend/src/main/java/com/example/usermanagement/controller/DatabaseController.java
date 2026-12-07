
package com.example.usermanagement.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class DatabaseController {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/api/database/test")
    public Map<String, String> testDatabase() {

        String result = jdbcTemplate.queryForObject(
                "SELECT 'PostgreSQL Connected Successfully!'",
                String.class
        );

        return Map.of("message", result);
    }
}
