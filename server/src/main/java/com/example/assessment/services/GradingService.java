package com.example.assessment.services;

import com.example.assessment.models.*;
import com.google.cloud.firestore.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Service
public class GradingService {

    @Autowired
    private Firestore firestore;

    @Autowired
    private CodeExecutionService codeExecutionService;

    @Autowired
    private QuestionService questionService;

    private static final String RESPONSES_COLLECTION = "question_responses";

    public QuestionResponse gradeResponse(QuestionResponse response) throws ExecutionException, InterruptedException {
        Question question = questionService.getQuestionById(response.getQuestionId());
        if (question == null) throw new RuntimeException("Question not found");

        response.setMaxMarks(question.getMarks());
        response.setQuestionType(question.getType());

        switch (question.getType().toUpperCase()) {
            case "MCQ":
                gradeMCQ(response, question);
                break;
            case "TRUE_FALSE":
                gradeTrueFalse(response, question);
                break;
            case "SHORT_ANSWER":
                gradeShortAnswer(response, question);
                break;
            case "CODING":
                gradeCoding(response, question);
                break;
        }

        // Save graded response
        DocumentReference ref;
        if (response.getId() != null) {
            ref = firestore.collection(RESPONSES_COLLECTION).document(response.getId());
        } else {
            ref = firestore.collection(RESPONSES_COLLECTION).document();
            response.setId(ref.getId());
        }
        ref.set(response).get();

        return response;
    }

    private void gradeMCQ(QuestionResponse response, Question question) {
        if (response.getSelectedOptionIndex() != null &&
            response.getSelectedOptionIndex() == question.getCorrectOptionIndex()) {
            response.setMarksAwarded(question.getMarks());
            response.setFeedback("Correct!");
        } else {
            response.setMarksAwarded(0);
            String correctOpt = question.getOptions().get(question.getCorrectOptionIndex());
            response.setFeedback("Incorrect. Correct answer: " + correctOpt);
        }
        response.setAutoGraded(true);
    }

    private void gradeTrueFalse(QuestionResponse response, Question question) {
        if (response.getSelectedAnswer() != null &&
            response.getSelectedAnswer().equals(question.getCorrectAnswer())) {
            response.setMarksAwarded(question.getMarks());
            response.setFeedback("Correct!");
        } else {
            response.setMarksAwarded(0);
            response.setFeedback("Incorrect. Correct answer: " + question.getCorrectAnswer());
        }
        response.setAutoGraded(true);
    }

    private void gradeShortAnswer(QuestionResponse response, Question question) {
        if (response.getTextAnswer() == null || response.getTextAnswer().trim().isEmpty()) {
            response.setMarksAwarded(0);
            response.setFeedback("No answer provided.");
            response.setAutoGraded(true);
            return;
        }

        String studentAns = response.getTextAnswer().trim().toLowerCase();
        String expectedAns = question.getExpectedAnswer() != null ? question.getExpectedAnswer().trim().toLowerCase() : "";

        // Exact match
        if (studentAns.equals(expectedAns)) {
            response.setMarksAwarded(question.getMarks());
            response.setFeedback("Correct! Exact match.");
            response.setAutoGraded(true);
            return;
        }

        // Keyword matching
        if (question.getAcceptableKeywords() != null && !question.getAcceptableKeywords().isEmpty()) {
            int matchedKeywords = 0;
            for (String keyword : question.getAcceptableKeywords()) {
                if (studentAns.contains(keyword.toLowerCase())) matchedKeywords++;
            }
            
            float matchRatio = (float) matchedKeywords / question.getAcceptableKeywords().size();
            if (matchRatio >= 0.8) {
                response.setMarksAwarded(question.getMarks());
                response.setFeedback("Correct! All key points covered.");
            } else if (matchRatio >= 0.5) {
                response.setMarksAwarded((int)(question.getMarks() * 0.7));
                response.setFeedback("Partially correct. Some key points missing.");
            } else if (matchRatio > 0) {
                response.setMarksAwarded((int)(question.getMarks() * 0.3));
                response.setFeedback("Needs improvement. Most key points missing.");
            } else {
                response.setMarksAwarded(0);
                response.setFeedback("Incorrect. Review the topic.");
            }
            response.setAutoGraded(true);
        } else {
            // No auto-grading possible, needs teacher review
            response.setMarksAwarded(0);
            response.setFeedback("Pending teacher review.");
            response.setAutoGraded(false);
        }
    }

    private void gradeCoding(QuestionResponse response, Question question) {
        if (response.getCode() == null || response.getCode().trim().isEmpty()) {
            response.setMarksAwarded(0);
            response.setFeedback("No code submitted.");
            response.setAutoGraded(true);
            return;
        }

        List<TestCase> testCases = question.getTestCases();
        if (testCases == null || testCases.isEmpty()) {
            response.setAutoGraded(false);
            response.setFeedback("No test cases defined. Pending manual review.");
            return;
        }

        String lang = response.getLanguage() != null ? response.getLanguage() : question.getLanguage();
        List<TestCaseResult> results = codeExecutionService.executeCode(response.getCode(), lang, testCases);

        response.setCodeResults(results);
        int passed = (int) results.stream().filter(TestCaseResult::isPassed).count();
        int total = results.size();

        // Check for compilation errors
        String compilationErr = results.stream()
                .filter(r -> r.getError() != null && r.getError().startsWith("Compilation Error"))
                .map(TestCaseResult::getError)
                .findFirst().orElse(null);

        if (compilationErr != null) {
            response.setCompilationError(compilationErr);
            response.setMarksAwarded(0);
            response.setFeedback("Compilation error. Fix your code and try again.");
        } else {
            float ratio = (float) passed / total;
            response.setMarksAwarded((int) (question.getMarks() * ratio));
            response.setFeedback(passed + "/" + total + " test cases passed.");
        }

        response.setAutoGraded(true);
    }

    public List<QuestionResponse> getResponsesBySubmission(String submissionId) throws ExecutionException, InterruptedException {
        return firestore.collection(RESPONSES_COLLECTION)
                .whereEqualTo("submissionId", submissionId)
                .get().get().getDocuments().stream()
                .map(doc -> doc.toObject(QuestionResponse.class))
                .collect(Collectors.toList());
    }

    public List<QuestionResponse> getResponsesByStudentAndAssignment(String studentId, String assignmentId) throws ExecutionException, InterruptedException {
        // Get all questions for this assignment
        List<Question> questions = questionService.getQuestionsByAssignment(assignmentId);
        List<String> questionIds = questions.stream().map(Question::getId).collect(Collectors.toList());

        if (questionIds.isEmpty()) return new ArrayList<>();

        // Get responses for this student and these questions
        List<QuestionResponse> allResponses = new ArrayList<>();
        // Firestore 'in' query limited to 10, so batch
        for (int i = 0; i < questionIds.size(); i += 10) {
            List<String> batch = questionIds.subList(i, Math.min(i + 10, questionIds.size()));
            List<QuestionResponse> batchResults = firestore.collection(RESPONSES_COLLECTION)
                    .whereIn("questionId", batch)
                    .whereEqualTo("submissionId", studentId + "_" + assignmentId)
                    .get().get().getDocuments().stream()
                    .map(doc -> doc.toObject(QuestionResponse.class))
                    .collect(Collectors.toList());
            allResponses.addAll(batchResults);
        }

        return allResponses;
    }
}
