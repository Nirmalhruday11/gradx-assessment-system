package com.example.assessment.services;

import com.example.assessment.models.ActivityLog;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.Firestore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.concurrent.ExecutionException;

@Service
public class ActivityLogService {

    private static final Logger logger = LoggerFactory.getLogger(ActivityLogService.class);
    
    @Autowired
    private Firestore firestore;

    private static final String COLLECTION = "activityLogs";

    public void logActivity(String userId, String action, String resourceId, String metadata) {
        try {
            ActivityLog log = ActivityLog.builder()
                .userId(userId)
                .action(action)
                .resourceId(resourceId)
                .metadata(metadata)
                .timestamp(System.currentTimeMillis())
                .build();

            DocumentReference ref = firestore.collection(COLLECTION).document();
            log.setId(ref.getId());
            ref.set(log).get();
            
            logger.info("Activity Logged [{}]: User={}, Resource={}", action, userId, resourceId);
        } catch (Exception e) {
            logger.error("Failed to log activity [{}]:", action, e);
        }
    }
}
