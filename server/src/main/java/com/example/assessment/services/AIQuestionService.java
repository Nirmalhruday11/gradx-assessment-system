package com.example.assessment.services;

import com.example.assessment.models.Question;
import com.example.assessment.models.TestCase;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.*;

@Service
public class AIQuestionService {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public List<Question> generateQuestions(String topic, String type, int count, String difficulty, String assignmentId) {
        if (geminiApiKey == null || geminiApiKey.isEmpty()) {
            // Fallback: generate template questions locally
            return generateFallbackQuestions(topic, type, count, difficulty, assignmentId);
        }

        try {
            String prompt = buildPrompt(topic, type, count, difficulty);
            String response = callGeminiAPI(prompt);
            return parseAIResponse(response, type, assignmentId);
        } catch (Exception e) {
            e.printStackTrace();
            return generateFallbackQuestions(topic, type, count, difficulty, assignmentId);
        }
    }

    private String buildPrompt(String topic, String type, int count, String difficulty) {
        StringBuilder sb = new StringBuilder();
        sb.append("Generate exactly ").append(count).append(" ").append(difficulty).append(" difficulty ");

        switch (type.toUpperCase()) {
            case "MCQ":
                sb.append("multiple choice questions about \"").append(topic).append("\". ");
                sb.append("Each question must have exactly 4 options. ");
                sb.append("Format each question as:\n");
                sb.append("Q: [question text]\n");
                sb.append("A) [option 1]\nB) [option 2]\nC) [option 3]\nD) [option 4]\n");
                sb.append("CORRECT: [A/B/C/D]\n");
                sb.append("---\n");
                break;
            case "TRUE_FALSE":
                sb.append("true or false questions about \"").append(topic).append("\". ");
                sb.append("Format each question as:\n");
                sb.append("Q: [statement]\n");
                sb.append("ANSWER: [TRUE/FALSE]\n");
                sb.append("---\n");
                break;
            case "SHORT_ANSWER":
                sb.append("short answer questions about \"").append(topic).append("\". ");
                sb.append("Format each question as:\n");
                sb.append("Q: [question text]\n");
                sb.append("ANSWER: [expected answer]\n");
                sb.append("KEYWORDS: [comma separated keywords for grading]\n");
                sb.append("---\n");
                break;
            case "CODING":
                sb.append("coding problems about \"").append(topic).append("\". ");
                sb.append("For each problem provide:\n");
                sb.append("TITLE: [problem title]\n");
                sb.append("Q: [problem description]\n");
                sb.append("SAMPLE_INPUT: [sample input]\n");
                sb.append("SAMPLE_OUTPUT: [sample output]\n");
                sb.append("TEST_INPUT_1: [test input]\n");
                sb.append("TEST_OUTPUT_1: [expected output]\n");
                sb.append("TEST_INPUT_2: [test input]\n");
                sb.append("TEST_OUTPUT_2: [expected output]\n");
                sb.append("---\n");
                break;
        }

        return sb.toString();
    }

    private String callGeminiAPI(String prompt) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + geminiApiKey;

        Map<String, Object> body = new HashMap<>();
        List<Map<String, Object>> contents = new ArrayList<>();
        Map<String, Object> content = new HashMap<>();
        List<Map<String, String>> parts = new ArrayList<>();
        parts.add(Map.of("text", prompt));
        content.put("parts", parts);
        contents.add(content);
        body.put("contents", contents);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
        if (response.getBody() != null) {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
            if (candidates != null && !candidates.isEmpty()) {
                Map<String, Object> contentMap = (Map<String, Object>) candidates.get(0).get("content");
                List<Map<String, String>> partsList = (List<Map<String, String>>) contentMap.get("parts");
                return partsList.get(0).get("text");
            }
        }
        return "";
    }

    private List<Question> parseAIResponse(String response, String type, String assignmentId) {
        List<Question> questions = new ArrayList<>();
        String[] blocks = response.split("---");
        int order = 0;

        for (String block : blocks) {
            block = block.trim();
            if (block.isEmpty()) continue;

            try {
                Question q = new Question();
                q.setAssignmentId(assignmentId);
                q.setType(type.toUpperCase());
                q.setOrderIndex(order++);
                q.setMarks(type.equalsIgnoreCase("CODING") ? 10 : 2);

                switch (type.toUpperCase()) {
                    case "MCQ":
                        parseMCQ(block, q);
                        break;
                    case "TRUE_FALSE":
                        parseTrueFalse(block, q);
                        break;
                    case "SHORT_ANSWER":
                        parseShortAnswer(block, q);
                        break;
                    case "CODING":
                        parseCoding(block, q);
                        break;
                }
                questions.add(q);
            } catch (Exception e) {
                // Skip malformed question
            }
        }
        return questions;
    }

    private void parseMCQ(String block, Question q) {
        String[] lines = block.split("\n");
        StringBuilder questionText = new StringBuilder();
        List<String> options = new ArrayList<>();
        int correct = 0;

        for (String line : lines) {
            line = line.trim();
            if (line.startsWith("Q:")) {
                questionText.append(line.substring(2).trim());
            } else if (line.matches("^[A-D]\\).*")) {
                options.add(line.substring(2).trim());
            } else if (line.startsWith("CORRECT:")) {
                String ans = line.substring(8).trim().toUpperCase();
                correct = ans.charAt(0) - 'A';
            }
        }

        q.setQuestionText(questionText.toString());
        q.setOptions(options.isEmpty() ? Arrays.asList("Option A", "Option B", "Option C", "Option D") : options);
        q.setCorrectOptionIndex(correct);
    }

    private void parseTrueFalse(String block, Question q) {
        String[] lines = block.split("\n");
        for (String line : lines) {
            line = line.trim();
            if (line.startsWith("Q:")) {
                q.setQuestionText(line.substring(2).trim());
            } else if (line.startsWith("ANSWER:")) {
                q.setCorrectAnswer(line.substring(7).trim().equalsIgnoreCase("TRUE"));
            }
        }
    }

    private void parseShortAnswer(String block, Question q) {
        String[] lines = block.split("\n");
        for (String line : lines) {
            line = line.trim();
            if (line.startsWith("Q:")) {
                q.setQuestionText(line.substring(2).trim());
            } else if (line.startsWith("ANSWER:")) {
                q.setExpectedAnswer(line.substring(7).trim());
            } else if (line.startsWith("KEYWORDS:")) {
                String[] kw = line.substring(9).trim().split(",");
                List<String> keywords = new ArrayList<>();
                for (String k : kw) keywords.add(k.trim());
                q.setAcceptableKeywords(keywords);
            }
        }
    }

    private void parseCoding(String block, Question q) {
        String[] lines = block.split("\n");
        List<TestCase> testCases = new ArrayList<>();
        Map<String, String> testInputs = new HashMap<>();
        Map<String, String> testOutputs = new HashMap<>();

        for (String line : lines) {
            line = line.trim();
            if (line.startsWith("TITLE:")) {
                q.setQuestionText(line.substring(6).trim());
            } else if (line.startsWith("Q:")) {
                q.setQuestionText(q.getQuestionText() != null ? q.getQuestionText() : line.substring(2).trim());
            } else if (line.startsWith("SAMPLE_INPUT:")) {
                q.setSampleInput(line.substring(13).trim());
            } else if (line.startsWith("SAMPLE_OUTPUT:")) {
                q.setSampleOutput(line.substring(14).trim());
            } else if (line.matches("^TEST_INPUT_\\d+:.*")) {
                String num = line.replaceAll("^TEST_INPUT_(\\d+):.*", "$1");
                testInputs.put(num, line.substring(line.indexOf(':') + 1).trim());
            } else if (line.matches("^TEST_OUTPUT_\\d+:.*")) {
                String num = line.replaceAll("^TEST_OUTPUT_(\\d+):.*", "$1");
                testOutputs.put(num, line.substring(line.indexOf(':') + 1).trim());
            }
        }

        for (String key : testInputs.keySet()) {
            TestCase tc = new TestCase();
            tc.setId("tc_" + key);
            tc.setInput(testInputs.get(key));
            tc.setExpectedOutput(testOutputs.getOrDefault(key, ""));
            tc.setHidden(Integer.parseInt(key) > 1);
            testCases.add(tc);
        }
        q.setTestCases(testCases);
        q.setLanguage("ALL");
    }

    private List<Question> generateFallbackQuestions(String topic, String type, int count, String difficulty, String assignmentId) {
        List<Question> questions = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            Question q = new Question();
            q.setAssignmentId(assignmentId);
            q.setType(type.toUpperCase());
            q.setOrderIndex(i);

            switch (type.toUpperCase()) {
                case "MCQ":
                    q.setQuestionText("Sample " + difficulty + " MCQ about " + topic + " #" + (i + 1));
                    q.setOptions(Arrays.asList("Option A", "Option B", "Option C", "Option D"));
                    q.setCorrectOptionIndex(0);
                    q.setMarks(2);
                    break;
                case "TRUE_FALSE":
                    q.setQuestionText("Sample True/False statement about " + topic + " #" + (i + 1));
                    q.setCorrectAnswer(true);
                    q.setMarks(1);
                    break;
                case "SHORT_ANSWER":
                    q.setQuestionText("Explain " + topic + " concept #" + (i + 1));
                    q.setExpectedAnswer("Expected answer for " + topic);
                    q.setAcceptableKeywords(Arrays.asList(topic.toLowerCase().split(" ")));
                    q.setMarks(5);
                    break;
                case "CODING":
                    q.setQuestionText("Write a program for " + topic + " #" + (i + 1));
                    q.setSampleInput("5");
                    q.setSampleOutput("25");
                    q.setLanguage("ALL");
                    q.setDifficulty(difficulty);
                    q.setMarks(10);
                    List<TestCase> tcs = new ArrayList<>();
                    TestCase tc1 = new TestCase();
                    tc1.setId("tc_1");
                    tc1.setInput("5");
                    tc1.setExpectedOutput("25");
                    tcs.add(tc1);
                    q.setTestCases(tcs);
                    break;
            }
            questions.add(q);
        }
        return questions;
    }
}
