package com.example.assessment.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionResponse {
    private String id;
    private String submissionId;
    private String questionId;
    private String questionType; // MCQ, TRUE_FALSE, SHORT_ANSWER, CODING

    // MCQ / TRUE_FALSE
    private Integer selectedOptionIndex;
    private Boolean selectedAnswer; // for true/false

    // SHORT_ANSWER
    private String textAnswer;

    // CODING
    private String code;
    private String language;
    private List<TestCaseResult> codeResults;
    private String compilationError;

    // Grading
    private int marksAwarded;
    private int maxMarks;
    private boolean autoGraded;
    private String feedback;
}
