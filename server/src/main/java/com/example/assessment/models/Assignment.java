package com.example.assessment.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Assignment {
    private String id;
    private String title;
    private String description;
    private long deadline; // Unix timestamp
    private int maxMarks;
    private String createdByTeacher;
}
