package com.example.assessment.services;

import com.example.assessment.models.User;
import com.example.assessment.security.JwtUtils;
import com.google.cloud.firestore.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.concurrent.ExecutionException;
import java.util.Map;
import java.util.HashMap;

import com.example.assessment.services.ActivityLogService;

@Service
public class UserService {

    @Autowired
    private Firestore firestore;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;
    
    @Autowired
    private ActivityLogService activityLogService;

    private static final String COLLECTION = "users";

    public String register(User user) throws ExecutionException, InterruptedException {
        // Simple check for existing user
        QuerySnapshot query = firestore.collection(COLLECTION).whereEqualTo("email", user.getEmail()).get().get();
        if (!query.isEmpty()) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        DocumentReference ref = firestore.collection(COLLECTION).document();
        user.setId(ref.getId());
        ref.set(user).get();
        
        activityLogService.logActivity(user.getId(), "REGISTER", "system", "New user registered");
        
        return "User registered successfully";
    }

    public Map<String, String> login(String email, String password) throws ExecutionException, InterruptedException {
        QuerySnapshot query = firestore.collection(COLLECTION).whereEqualTo("email", email).get().get();
        if (query.isEmpty()) {
            throw new IllegalArgumentException("User not found");
        }

        QueryDocumentSnapshot doc = query.getDocuments().get(0);
        User user = doc.toObject(User.class);

        if (passwordEncoder.matches(password, user.getPassword())) {
            String token = jwtUtils.generateToken(user.getEmail(), user.getRole());
            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            response.put("role", user.getRole());
            response.put("name", user.getName());
            response.put("id", user.getId());
            
            activityLogService.logActivity(user.getId(), "LOGIN", "system", "User logged in");
            
            return response;
        } else {
            throw new IllegalArgumentException("Invalid credentials");
        }
    }

    public User getUserById(String userId) throws ExecutionException, InterruptedException {
        DocumentSnapshot doc = firestore.collection(COLLECTION).document(userId).get().get();
        return doc.toObject(User.class);
    }
}
