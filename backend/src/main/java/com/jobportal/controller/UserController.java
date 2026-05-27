package com.jobportal.controller;

import com.jobportal.dto.UpdateProfileRequest;
import com.jobportal.dto.UserResponse;
import com.jobportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile(Principal principal) {
        return ResponseEntity.ok(userService.getProfile(principal.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(Principal principal,
                                                       @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(principal.getName(), request));
    }

    @PostMapping("/resume")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, String>> uploadResume(Principal principal,
                                                             @RequestParam("file") MultipartFile file) throws IOException {
        String url = userService.uploadResume(principal.getName(), file);
        return ResponseEntity.ok(Map.of("resumeUrl", url));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Long>> getStats() {
        return ResponseEntity.ok(userService.getAdminStats());
    }

    @GetMapping("/public-stats")
    public ResponseEntity<Map<String, Long>> getPublicStats() {
        return ResponseEntity.ok(userService.getPublicStats());
    }

    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, String>> sendOtp(Principal principal) {
        userService.sendOtp(principal.getName());
        return ResponseEntity.ok(Map.of("message", "OTP sent successfully"));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, String>> verifyOtp(Principal principal, @RequestBody Map<String, String> body) {
        String otp = body.get("otp");
        userService.verifyOtp(principal.getName(), otp);
        return ResponseEntity.ok(Map.of("message", "Email verified successfully"));
    }
}
