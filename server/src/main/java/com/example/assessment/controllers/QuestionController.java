package com.example.assessment.controllers;

import com.example.assessment.models.Question;
import com.example.assessment.services.QuestionService;
import com.example.assessment.services.AIQuestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.assessment.dto.ApiResponse;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    @Autowired
    private QuestionService questionService;

    @Autowired
    private AIQuestionService aiQuestionService;

    @PostMapping("/create")
    public ResponseEntity<?> createQuestion(@RequestBody Question question) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Question created", questionService.createQuestion(question)));
    }

    @PostMapping("/create-batch")
    public ResponseEntity<?> createQuestions(@RequestBody List<Question> questions) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Questions batch created", questionService.createQuestions(questions)));
    }

    @GetMapping("/assignment/{assignmentId}")
    public ResponseEntity<?> getQuestionsByAssignment(@PathVariable String assignmentId) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Assessment questions retrieved", questionService.getQuestionsByAssignment(assignmentId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getQuestionById(@PathVariable String id) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Question retrieved", questionService.getQuestionById(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteQuestion(@PathVariable String id) throws Exception {
        questionService.deleteQuestion(id);
        return ResponseEntity.ok(ApiResponse.success("Question deleted", id));
    }

    // AI Question Generation
    @PostMapping("/generate")
    public ResponseEntity<?> generateQuestions(@RequestBody Map<String, Object> request) throws Exception {
        String topic = (String) request.get("topic");
        String type = (String) request.get("type");
        int count = request.get("count") != null ? (int) request.get("count") : 5;
        String difficulty = request.get("difficulty") != null ? (String) request.get("difficulty") : "MEDIUM";
        String assignmentId = (String) request.get("assignmentId");

        List<Question> generated = aiQuestionService.generateQuestions(topic, type, count, difficulty, assignmentId);
        return ResponseEntity.ok(ApiResponse.success("AI generated questions successfully", generated));
    }

    // AI generate and save in one shot
    @PostMapping("/generate-and-save")
    public ResponseEntity<?> generateAndSave(@RequestBody Map<String, Object> request) throws Exception {
        String topic = (String) request.get("topic");
        String type = (String) request.get("type");
        int count = request.get("count") != null ? (int) request.get("count") : 5;
        String difficulty = request.get("difficulty") != null ? (String) request.get("difficulty") : "MEDIUM";
        String assignmentId = (String) request.get("assignmentId");

        List<Question> generated = aiQuestionService.generateQuestions(topic, type, count, difficulty, assignmentId);
        List<String> ids = questionService.createQuestions(generated);
        return ResponseEntity.ok(ApiResponse.success("AI questions generated and saved", Map.of("questions", generated, "ids", ids)));
    }
}
