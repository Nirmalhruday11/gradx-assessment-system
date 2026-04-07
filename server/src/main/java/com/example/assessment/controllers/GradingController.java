package com.example.assessment.controllers;

import com.example.assessment.models.QuestionResponse;
import com.example.assessment.services.GradingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.assessment.dto.ApiResponse;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/grading")
public class GradingController {

    @Autowired
    private GradingService gradingService;

    @PostMapping("/submit")
    public ResponseEntity<?> submitAndGrade(@RequestBody QuestionResponse response) throws Exception {
        QuestionResponse graded = gradingService.gradeResponse(response);
        return ResponseEntity.ok(ApiResponse.success("Response graded", graded));
    }

    @PostMapping("/submit-batch")
    public ResponseEntity<?> submitBatch(@RequestBody List<QuestionResponse> responses) throws Exception {
        List<QuestionResponse> results = new java.util.ArrayList<>();
        for (QuestionResponse r : responses) {
            results.add(gradingService.gradeResponse(r));
        }
        return ResponseEntity.ok(ApiResponse.success("Batch graded", results));
    }

    @GetMapping("/submission/{submissionId}")
    public ResponseEntity<?> getGradedResponses(@PathVariable String submissionId) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Graded responses retrieved", gradingService.getResponsesBySubmission(submissionId)));
    }
}
