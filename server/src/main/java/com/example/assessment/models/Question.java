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
public class Question {
    private String id;
    private String assignmentId;
    private String type; // MCQ, TRUE_FALSE, SHORT_ANSWER, CODING
    private String questionText;
    private int marks;
    private int orderIndex;

    // MCQ fields
    private List<String> options;
    private int correctOptionIndex; // 0-based index
    
    // TRUE_FALSE fields
    private Boolean correctAnswer; // true or false

    // SHORT_ANSWER fields
    private String expectedAnswer; // for auto-grading short answers
    private List<String> acceptableKeywords; // keywords to check in answer

    // CODING fields
    private String language; // JAVA, PYTHON, CPP, ALL
    private String difficulty; // EASY, MEDIUM, HARD
    private String boilerplateCode;
    private String sampleInput;
    private String sampleOutput;
    private List<TestCase> testCases;
}
