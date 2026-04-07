package com.example.assessment.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodingQuestion {
    private String id;
    private String title;
    private String description;
    private String difficulty; // EASY, MEDIUM, HARD
    private String language; // JAVA, PYTHON, CPP, or ALL
    private int maxMarks;
    private long deadline;
    private String createdBy;
    private List<TestCase> testCases;
    private String sampleInput;
    private String sampleOutput;
    private String boilerplateCode;
    private String assignmentId; // Link to parent assignment (optional)
}
