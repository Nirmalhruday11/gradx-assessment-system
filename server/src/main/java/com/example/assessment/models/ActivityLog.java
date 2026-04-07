package com.example.assessment.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActivityLog {
    private String id;
    private String userId;
    private String resourceId; // assignmentId, submissionId, etc.
    private String action; // LOGIN, EXAM_START, EXAM_SUBMIT, VIOLATION_TAB_SWITCH
    private long timestamp;
    private String metadata;
}
