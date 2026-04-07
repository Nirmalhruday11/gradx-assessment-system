package com.example.assessment.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TestCase {
    private String id;
    private String input;
    private String expectedOutput;
    private boolean hidden; // Hidden test cases are not shown to students
}
