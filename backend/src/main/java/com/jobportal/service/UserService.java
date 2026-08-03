package com.jobportal.service;

import com.jobportal.dto.ApiModels.UpdateProfileRequest;
import com.jobportal.dto.ApiModels.UserResponse;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final EmailService emailService;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public UserResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return toResponse(user);
    }

    public UserResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getLocation() != null) user.setLocation(request.getLocation());
        if (request.getBio() != null) user.setBio(request.getBio());
        if (request.getCompanyName() != null) user.setCompanyName(request.getCompanyName());
        if (request.getCompanyWebsite() != null) user.setCompanyWebsite(request.getCompanyWebsite());

        user = userRepository.save(user);
        return toResponse(user);
    }

    public String uploadResume(String email, MultipartFile file) throws IOException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".pdf";
        String fileName = UUID.randomUUID() + extension;
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        String resumeUrl = "/uploads/resumes/" + fileName;
        
        // Reward 10 trust score points for uploading a resume for the first time
        if (user.getResumeUrl() == null || user.getResumeUrl().trim().isEmpty() || (user.getTrustScore() != null && user.getTrustScore() == 20)) {
            user.setTrustScore((user.getTrustScore() != null ? user.getTrustScore() : 0) + 10);
        }
        
        user.setResumeUrl(resumeUrl);
        userRepository.save(user);

        return resumeUrl;
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public Map<String, Long> getAdminStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("totalStudents", userRepository.countByRole(User.Role.STUDENT));
        stats.put("totalEmployers", userRepository.countByRole(User.Role.EMPLOYER));
        stats.put("totalJobs", jobRepository.countByActiveTrue());
        stats.put("totalApplications", applicationRepository.count());
        stats.put("shortlisted", applicationRepository.countByStatus(com.jobportal.entity.Application.Status.SHORTLISTED));
        stats.put("rejected", applicationRepository.countByStatus(com.jobportal.entity.Application.Status.REJECTED));
        return stats;
    }

    public Map<String, Long> getPublicStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("activeJobs", jobRepository.countByActiveTrue());
        stats.put("totalEmployers", userRepository.countByRole(User.Role.EMPLOYER));
        stats.put("totalApplications", applicationRepository.count());
        stats.put("shortlisted", applicationRepository.countByStatus(com.jobportal.entity.Application.Status.SHORTLISTED));
        return stats;
    }

    public UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .phone(user.getPhone())
                .location(user.getLocation())
                .bio(user.getBio())
                .resumeUrl(user.getResumeUrl())
                .companyName(user.getCompanyName())
                .companyWebsite(user.getCompanyWebsite())
                .emailVerified(user.getEmailVerified() != null && user.getEmailVerified())
                .trustScore(user.getTrustScore())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public void sendOtp(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        
        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            throw new IllegalStateException("Email is already verified");
        }
        
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtp(otp);
        user.setOtpExpiry(java.time.LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);
        
        emailService.sendOtpEmail(email, otp);
    }
    
    public void verifyOtp(String email, String otp) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
                
        if (user.getOtp() == null || user.getOtpExpiry() == null || java.time.LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            throw new IllegalArgumentException("OTP is expired or invalid");
        }
        
        if (!user.getOtp().equals(otp)) {
            throw new IllegalArgumentException("Invalid OTP");
        }
        
        user.setEmailVerified(true);
        user.setOtp(null);
        user.setOtpExpiry(null);
        user.setTrustScore((user.getTrustScore() != null ? user.getTrustScore() : 0) + 20);
        userRepository.save(user);
    }
}
