package com.example.assessment.services;

import com.example.assessment.models.Assignment;
import com.google.cloud.firestore.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Service
public class AssignmentService {

    @Autowired
    private Firestore firestore;

    private static final String COLLECTION = "assignments";

    public String createAssignment(Assignment assignment) throws ExecutionException, InterruptedException {
        DocumentReference ref = firestore.collection(COLLECTION).document();
        assignment.setId(ref.getId());
        ref.set(assignment).get();
        return "Assignment created successfully";
    }

    public List<Assignment> getAllAssignments() throws ExecutionException, InterruptedException {
        return firestore.collection(COLLECTION).get().get().getDocuments().stream()
                .map(doc -> doc.toObject(Assignment.class))
                .collect(Collectors.toList());
    }

    public Assignment getAssignmentById(String id) throws ExecutionException, InterruptedException {
        DocumentSnapshot doc = firestore.collection(COLLECTION).document(id).get().get();
        return doc.toObject(Assignment.class);
    }
}
