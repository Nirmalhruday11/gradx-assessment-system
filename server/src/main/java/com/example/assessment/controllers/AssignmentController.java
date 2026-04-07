package com.example.assessment.controllers;

import com.example.assessment.models.Assignment;
import com.example.assessment.services.AssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.assessment.dto.ApiResponse;

import java.util.concurrent.ExecutionException;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    @Autowired
    private AssignmentService assignmentService;

    @GetMapping
    public ResponseEntity<?> getAllAssignments() throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Assignments retrieved", assignmentService.getAllAssignments()));
    }

    @PostMapping("/create")
    public ResponseEntity<?> createAssignment(@RequestBody Assignment assignment) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Assignment created successfully", assignmentService.createAssignment(assignment)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAssignmentById(@PathVariable String id) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Assignment retrieved", assignmentService.getAssignmentById(id)));
    }
}
