package com.example.assessment.services;

import com.example.assessment.models.MalpracticeLog;
import com.google.cloud.firestore.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutionException;

import com.example.assessment.services.ActivityLogService;

@Service
public class MalpracticeService {

    @Autowired
    private Firestore firestore;
    
    @Autowired
    private ActivityLogService activityLogService;

    private static final String COLLECTION = "malpractice_logs";

    public String logViolation(String studentId, String assignmentId) throws ExecutionException, InterruptedException {
        QuerySnapshot query = firestore.collection(COLLECTION)
                .whereEqualTo("studentId", studentId)
                .whereEqualTo("assignmentId", assignmentId)
                .get().get();

        if (query.isEmpty()) {
            List<Long> ts = new ArrayList<>();
            ts.add(System.currentTimeMillis());
            MalpracticeLog log = MalpracticeLog.builder()
                    .studentId(studentId)
                    .assignmentId(assignmentId)
                    .violations(1)
                    .timestamps(ts)
                    .build();
            DocumentReference ref = firestore.collection(COLLECTION).document();
            log.setId(ref.getId());
            ref.set(log).get();
            activityLogService.logActivity(studentId, "VIOLATION", assignmentId, "First violation logged");
            return "Violated: 1";
        } else {
            DocumentSnapshot doc = query.getDocuments().get(0);
            MalpracticeLog log = doc.toObject(MalpracticeLog.class);
            log.setViolations(log.getViolations() + 1);
            List<Long> ts = log.getTimestamps();
            ts.add(System.currentTimeMillis());
            log.setTimestamps(ts);
            firestore.collection(COLLECTION).document(log.getId()).set(log).get();
            activityLogService.logActivity(studentId, "VIOLATION", assignmentId, "Violation logged. Total: " + log.getViolations());
            return "Violated: " + log.getViolations();
        }
    }

    public int getViolationCount(String studentId, String assignmentId) throws ExecutionException, InterruptedException {
        QuerySnapshot query = firestore.collection(COLLECTION)
                .whereEqualTo("studentId", studentId)
                .whereEqualTo("assignmentId", assignmentId)
                .get().get();

        if (query.isEmpty()) return 0;
        return query.getDocuments().get(0).toObject(MalpracticeLog.class).getViolations();
    }
}
