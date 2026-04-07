package com.example.assessment.controllers;

import com.example.assessment.models.Submission;
import com.example.assessment.services.SubmissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.assessment.dto.ApiResponse;

@RestController
@RequestMapping("/api/submissions")
public class SubmissionController {

    @Autowired
    private SubmissionService submissionService;

    @PostMapping("/start")
    public ResponseEntity<?> startSubmission(@RequestBody Submission submission) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Assessment started", submissionService.startSubmission(submission)));
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitAnswers(@RequestBody Submission submission) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Submission successfully saved", submissionService.submitAnswers(submission)));
    }

    @GetMapping("/student/{id}")
    public ResponseEntity<?> getStudentSubmissions(@PathVariable String id) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Student submissions retrieved", submissionService.getSubmissionsByStudent(id)));
    }

    @GetMapping("/assignment/{id}")
    public ResponseEntity<?> getAssignmentSubmissions(@PathVariable String id) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Assignment submissions retrieved", submissionService.getSubmissionsByAssignment(id)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getSubmissionById(@PathVariable String id) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Submission details retrieved", submissionService.getSubmissionById(id)));
    }
}
