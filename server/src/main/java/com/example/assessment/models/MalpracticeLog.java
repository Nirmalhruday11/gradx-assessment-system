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
public class MalpracticeLog {
    private String id;
    private String studentId;
    private String assignmentId;
    private int violations;
    private List<Long> timestamps;
}
