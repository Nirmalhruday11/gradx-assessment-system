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
public class CodeSubmission {
    private String id;
    private String questionId;
    private String studentId;
    private String studentName;
    private String code;
    private String language; // JAVA, PYTHON, CPP
    private List<TestCaseResult> results;
    private int totalTestCases;
    private int passedTestCases;
    private int marks;
    private int maxMarks;
    private String status; // PENDING, RUNNING, COMPLETED, ERROR
    private long submittedAt;
    private String compilationError;
}
