package com.retailai.controller;

import com.retailai.service.RetailAiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*") 
public class RetailAiController {

    private final RetailAiService service;

    public RetailAiController(RetailAiService service) {
        this.service = service;
    }

    @PostMapping("/train")
    public ResponseEntity<Map<String, String>> trainModel() {
        service.trainModel();
        return ResponseEntity.ok(Map.of("message", "Model trained with sample data successfully!"));
    }

    @GetMapping("/recommend/{product}")
    public ResponseEntity<List<String>> getRecommendations(@PathVariable String product) {
        return ResponseEntity.ok(service.getRecommendations(product));
    }

    @GetMapping("/reminder/{userId}")
    public ResponseEntity<List<String>> getReminders(@PathVariable String userId) {
        return ResponseEntity.ok(service.getReminders(userId));
    }
}
