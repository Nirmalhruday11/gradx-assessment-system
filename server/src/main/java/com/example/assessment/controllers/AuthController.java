package com.example.assessment.controllers;

import com.example.assessment.models.User;
import com.example.assessment.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.assessment.dto.ApiResponse;

import java.util.Map;
import java.util.concurrent.ExecutionException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Registration successful", userService.register(user)));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) throws Exception {
        return ResponseEntity.ok(ApiResponse.success("Login successful", userService.login(credentials.get("email"), credentials.get("password"))));
    }
}
