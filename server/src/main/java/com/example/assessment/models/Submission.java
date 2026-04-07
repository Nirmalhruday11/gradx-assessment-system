package com.example.assessment.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Submission {
    private String id;
    private String assignmentId;
    private String studentId;
    private Map<String, Object> answers;
    private String uploadedFileURL;
    private Integer marks;
    private String feedback;
    private String status; // STARTING, SUBMITTED, EVALUATED
    private String studentName;
    private long submittedAt;
}
