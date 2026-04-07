package com.example.assessment.controllers;

import com.example.assessment.services.MalpracticeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.assessment.dto.ApiResponse;

import java.util.Map;

@RestController
@RequestMapping("/api/malpractice")
public class MalpracticeController {

    @Autowired
    private MalpracticeService malpracticeService;

    @PostMapping("/log")
    public ResponseEntity<?> logMalpractice(@RequestBody Map<String, String> data) throws Exception {
        String studentId = data.get("studentId");
        String assignmentId = data.get("assignmentId");
        return ResponseEntity.ok(ApiResponse.success("Malpractice logged", malpracticeService.logViolation(studentId, assignmentId)));
    }

    @GetMapping("/count")
    public ResponseEntity<?> getViolationCount(@RequestParam String studentId, @RequestParam String assignmentId) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Violation count retrieved", malpracticeService.getViolationCount(studentId, assignmentId)));
    }
}
