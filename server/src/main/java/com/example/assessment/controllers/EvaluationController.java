package com.example.assessment.controllers;

import com.example.assessment.services.SubmissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/evaluate")
public class EvaluationController {

    @Autowired
    private SubmissionService submissionService;

    @PostMapping("/{submissionId}")
    public ResponseEntity<?> evaluate(@PathVariable String submissionId, @RequestBody Map<String, Object> data) {
        try {
            Integer marks = (Integer) data.get("marks");
            String feedback = (String) data.get("feedback");
            return ResponseEntity.ok(submissionService.evaluateSubmission(submissionId, marks, feedback));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(e.getMessage());
        }
    }
}
