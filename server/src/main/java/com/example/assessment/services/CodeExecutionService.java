package com.example.assessment.services;

import com.example.assessment.models.TestCase;
import com.example.assessment.models.TestCaseResult;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class CodeExecutionService {

    private static final long TIMEOUT_SECONDS = 10;

    public List<TestCaseResult> executeCode(String code, String language, List<TestCase> testCases) {
        List<TestCaseResult> results = new ArrayList<>();

        for (TestCase tc : testCases) {
            TestCaseResult result;
            try {
                switch (language.toUpperCase()) {
                    case "JAVA":
                        result = executeJava(code, tc);
                        break;
                    case "PYTHON":
                        result = executePython(code, tc);
                        break;
                    case "CPP":
                        result = executeCpp(code, tc);
                        break;
                    default:
                        result = TestCaseResult.builder()
                                .testCaseId(tc.getId())
                                .input(tc.getInput())
                                .expectedOutput(tc.getExpectedOutput())
                                .passed(false)
                                .hidden(tc.isHidden())
                                .error("Unsupported language: " + language)
                                .build();
                }
            } catch (Exception e) {
                result = TestCaseResult.builder()
                        .testCaseId(tc.getId())
                        .input(tc.getInput())
                        .expectedOutput(tc.getExpectedOutput())
                        .passed(false)
                        .hidden(tc.isHidden())
                        .error(e.getMessage())
                        .build();
            }
            results.add(result);
        }
        return results;
    }

    private TestCaseResult executeJava(String code, TestCase tc) throws Exception {
        Path tempDir = Files.createTempDirectory("java_exec_");
        try {
            // Extract class name from code
            String className = "Main";
            if (code.contains("public class ")) {
                int idx = code.indexOf("public class ") + 13;
                int end = code.indexOf(' ', idx);
                if (end == -1) end = code.indexOf('{', idx);
                if (end > idx) className = code.substring(idx, end).trim();
            }

            // Write source file
            Path sourceFile = tempDir.resolve(className + ".java");
            Files.writeString(sourceFile, code);

            // Compile
            ProcessBuilder compilePb = new ProcessBuilder("javac", sourceFile.toString());
            compilePb.redirectErrorStream(true);
            Process compileProcess = compilePb.start();
            String compileOutput = readProcessOutput(compileProcess);
            compileProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            if (compileProcess.exitValue() != 0) {
                return TestCaseResult.builder()
                        .testCaseId(tc.getId())
                        .input(tc.getInput())
                        .expectedOutput(tc.getExpectedOutput())
                        .passed(false)
                        .hidden(tc.isHidden())
                        .error("Compilation Error:\n" + compileOutput)
                        .build();
            }

            // Run
            return runProcess(new ProcessBuilder("java", "-cp", tempDir.toString(), className), tc);

        } finally {
            deleteDirectory(tempDir);
        }
    }

    private TestCaseResult executePython(String code, TestCase tc) throws Exception {
        Path tempDir = Files.createTempDirectory("python_exec_");
        try {
            Path sourceFile = tempDir.resolve("solution.py");
            Files.writeString(sourceFile, code);

            // Try python3 first, then python
            String pythonCmd = "python";
            try {
                Process test = new ProcessBuilder("python3", "--version").start();
                test.waitFor(2, TimeUnit.SECONDS);
                if (test.exitValue() == 0) pythonCmd = "python3";
            } catch (Exception ignored) {}

            return runProcess(new ProcessBuilder(pythonCmd, sourceFile.toString()), tc);

        } finally {
            deleteDirectory(tempDir);
        }
    }

    private TestCaseResult executeCpp(String code, TestCase tc) throws Exception {
        Path tempDir = Files.createTempDirectory("cpp_exec_");
        try {
            Path sourceFile = tempDir.resolve("solution.cpp");
            Path outputFile = tempDir.resolve("solution.exe");
            Files.writeString(sourceFile, code);

            // Compile
            ProcessBuilder compilePb = new ProcessBuilder("g++", "-o", outputFile.toString(), sourceFile.toString());
            compilePb.redirectErrorStream(true);
            Process compileProcess = compilePb.start();
            String compileOutput = readProcessOutput(compileProcess);
            compileProcess.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            if (compileProcess.exitValue() != 0) {
                return TestCaseResult.builder()
                        .testCaseId(tc.getId())
                        .input(tc.getInput())
                        .expectedOutput(tc.getExpectedOutput())
                        .passed(false)
                        .hidden(tc.isHidden())
                        .error("Compilation Error:\n" + compileOutput)
                        .build();
            }

            return runProcess(new ProcessBuilder(outputFile.toString()), tc);

        } finally {
            deleteDirectory(tempDir);
        }
    }

    private TestCaseResult runProcess(ProcessBuilder pb, TestCase tc) throws Exception {
        long startTime = System.currentTimeMillis();
        pb.redirectErrorStream(true);
        Process process = pb.start();

        // Write input
        if (tc.getInput() != null && !tc.getInput().isEmpty()) {
            process.getOutputStream().write(tc.getInput().getBytes());
            process.getOutputStream().flush();
        }
        process.getOutputStream().close();

        boolean completed = process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        long executionTime = System.currentTimeMillis() - startTime;

        if (!completed) {
            process.destroyForcibly();
            return TestCaseResult.builder()
                    .testCaseId(tc.getId())
                    .input(tc.getInput())
                    .expectedOutput(tc.getExpectedOutput())
                    .passed(false)
                    .hidden(tc.isHidden())
                    .error("Time Limit Exceeded (>" + TIMEOUT_SECONDS + "s)")
                    .executionTimeMs(executionTime)
                    .build();
        }

        String output = readProcessOutput(process).trim();
        String expected = tc.getExpectedOutput().trim();
        boolean passed = output.equals(expected);

        return TestCaseResult.builder()
                .testCaseId(tc.getId())
                .input(tc.getInput())
                .expectedOutput(tc.getExpectedOutput())
                .actualOutput(output)
                .passed(passed)
                .hidden(tc.isHidden())
                .executionTimeMs(executionTime)
                .error(process.exitValue() != 0 ? "Runtime Error (exit code: " + process.exitValue() + ")" : null)
                .build();
    }

    private String readProcessOutput(Process process) throws IOException {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\n");
            }
            return sb.toString();
        }
    }

    private void deleteDirectory(Path dir) {
        try {
            Files.walk(dir)
                    .sorted(java.util.Comparator.reverseOrder())
                    .map(Path::toFile)
                    .forEach(File::delete);
        } catch (IOException ignored) {}
    }
}
