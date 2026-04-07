package com.example.assessment.services;

import com.example.assessment.models.Question;
import com.google.cloud.firestore.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Service
public class QuestionService {

    @Autowired
    private Firestore firestore;

    private static final String COLLECTION = "questions";

    public String createQuestion(Question question) throws ExecutionException, InterruptedException {
        DocumentReference ref = firestore.collection(COLLECTION).document();
        question.setId(ref.getId());
        ref.set(question).get();
        return question.getId();
    }

    public List<String> createQuestions(List<Question> questions) throws ExecutionException, InterruptedException {
        WriteBatch batch = firestore.batch();
        List<String> ids = new java.util.ArrayList<>();
        for (Question q : questions) {
            DocumentReference ref = firestore.collection(COLLECTION).document();
            q.setId(ref.getId());
            batch.set(ref, q);
            ids.add(ref.getId());
        }
        batch.commit().get();
        return ids;
    }

    public List<Question> getQuestionsByAssignment(String assignmentId) throws ExecutionException, InterruptedException {
        return firestore.collection(COLLECTION)
                .whereEqualTo("assignmentId", assignmentId)
                .get().get().getDocuments().stream()
                .map(doc -> doc.toObject(Question.class))
                .sorted((q1, q2) -> Integer.compare(q1.getOrderIndex(), q2.getOrderIndex()))
                .collect(Collectors.toList());
    }

    public Question getQuestionById(String id) throws ExecutionException, InterruptedException {
        DocumentSnapshot doc = firestore.collection(COLLECTION).document(id).get().get();
        return doc.toObject(Question.class);
    }

    public void deleteQuestion(String id) throws ExecutionException, InterruptedException {
        firestore.collection(COLLECTION).document(id).delete().get();
    }

    public void deleteQuestionsByAssignment(String assignmentId) throws ExecutionException, InterruptedException {
        List<QueryDocumentSnapshot> docs = firestore.collection(COLLECTION)
                .whereEqualTo("assignmentId", assignmentId)
                .get().get().getDocuments();
        WriteBatch batch = firestore.batch();
        for (QueryDocumentSnapshot doc : docs) {
            batch.delete(doc.getReference());
        }
        batch.commit().get();
    }
}
