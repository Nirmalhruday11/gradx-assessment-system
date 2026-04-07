package com.example.assessment.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.cloud.FirestoreClient;
import com.google.cloud.firestore.Firestore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

import jakarta.annotation.PostConstruct;
import java.io.IOException;

@Configuration
public class FirebaseConfig {

    @Value("${firebase.config.path}")
    private Resource firebaseConfig;

    @PostConstruct
    public void initialize() {
        try {
            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseOptions.Builder optionsBuilder = FirebaseOptions.builder();
                String emulatorHost = System.getenv("FIRESTORE_EMULATOR_HOST");
                if (emulatorHost != null) {
                    optionsBuilder.setProjectId("dev-project");
                    optionsBuilder.setCredentials(GoogleCredentials.create(null));
                    System.out.println("Firebase initialized in EMULATOR mode.");
                } else {
                    optionsBuilder.setCredentials(GoogleCredentials.fromStream(firebaseConfig.getInputStream()));
                }
                FirebaseApp.initializeApp(optionsBuilder.build());
            }
        } catch (IOException e) {
            System.err.println("Failed to initialize Firebase: " + e.getMessage());
        }
    }

    @Bean
    public Firestore getFirestore() {
        return FirestoreClient.getFirestore();
    }
}
