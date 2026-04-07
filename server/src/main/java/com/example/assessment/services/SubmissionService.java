package com.example.assessment.services;

import com.example.assessment.models.Submission;
import com.google.cloud.firestore.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

import com.example.assessment.services.ActivityLogService;

@Service
public class SubmissionService {

    @Autowired
    private Firestore firestore;
    
    @Autowired
    private ActivityLogService activityLogService;

    private static final String COLLECTION = "submissions";

    public String startSubmission(Submission submission) throws ExecutionException, InterruptedException {
        DocumentReference ref = firestore.collection(COLLECTION).document();
        submission.setId(ref.getId());
        submission.setStatus("STARTING");
        ref.set(submission).get();
        
        activityLogService.logActivity(submission.getStudentId(), "EXAM_START", submission.getAssignmentId(), "Assessment started");
        return submission.getId();
    }

    public String submitAnswers(Submission submission) throws ExecutionException, InterruptedException {
        firestore.collection(COLLECTION).document(submission.getId())
                .set(submission).get();
                
        activityLogService.logActivity(submission.getStudentId(), "EXAM_SUBMIT", submission.getAssignmentId(), "Assessment submit status: " + submission.getStatus());
        return "Submission successful";
    }

    public List<Submission> getSubmissionsByStudent(String studentId) throws ExecutionException, InterruptedException {
        return firestore.collection(COLLECTION).whereEqualTo("studentId", studentId).get().get().getDocuments()
                .stream().map(doc -> doc.toObject(Submission.class))
                .collect(Collectors.toList());
    }

    public List<Submission> getSubmissionsByAssignment(String assignmentId) throws ExecutionException, InterruptedException {
        return firestore.collection(COLLECTION).whereEqualTo("assignmentId", assignmentId).get().get().getDocuments()
                .stream().map(doc -> doc.toObject(Submission.class))
                .collect(Collectors.toList());
    }

    public Submission getSubmissionById(String submissionId) throws ExecutionException, InterruptedException {
        DocumentSnapshot doc = firestore.collection(COLLECTION).document(submissionId).get().get();
        return doc.toObject(Submission.class);
    }

    public String evaluateSubmission(String submissionId, Integer marks, String feedback) throws ExecutionException, InterruptedException {
        firestore.collection(COLLECTION).document(submissionId)
                .update("marks", marks, "feedback", feedback, "status", "EVALUATED").get();
        return "Evaluation completed";
    }
}
