package com.jobportal.dto;

import com.jobportal.entity.Application;
import com.jobportal.entity.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

public class ApiModels {

    @Data
    public static class LoginRequest {
        @Email
        @NotBlank
        private String email;

        @NotBlank
        private String password;
    }

    @Data
    public static class RegisterRequest {
        @NotBlank
        @Size(min = 2, max = 100)
        private String name;

        @Email
        @NotBlank
        private String email;

        @NotBlank
        @Size(min = 6, max = 100)
        private String password;

        @NotNull
        private User.Role role;

        private String phone;
        private String location;
        private String companyName;
        private String companyWebsite;
    }

    @Data
    public static class GoogleAuthRequest {
        private String idToken;
        private String name;
        private String email;
        private String googleUid;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class AuthResponse {
        private String token;
        private String type;
        private Long id;
        private String name;
        private String email;
        private User.Role role;
    }

    @Data
    public static class JobRequest {
        @NotBlank
        @Size(min = 3, max = 200)
        private String title;

        @NotBlank
        private String description;

        private String skills;
        private String salary;

        @NotBlank
        private String category;

        private String location;
        private Double latitude;
        private Double longitude;
        private String experience;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class JobResponse {
        private Long id;
        private String title;
        private String description;
        private String skills;
        private String salary;
        private String category;
        private String location;
        private Double latitude;
        private Double longitude;
        private String experience;
        private Boolean active;
        private Long employerId;
        private String employerName;
        private String companyName;
        private Long applicationCount;
        private LocalDateTime createdAt;
    }

    @Data
    public static class ApplicationRequest {
        private Long jobId;
        private String coverLetter;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class ApplicationResponse {
        private Long id;
        private Long studentId;
        private String studentName;
        private String studentEmail;
        private String studentResumeUrl;
        private Long jobId;
        private String jobTitle;
        private String companyName;
        private Application.Status status;
        private String coverLetter;
        private LocalDateTime appliedAt;
    }

    @Data
    public static class UpdateProfileRequest {
        private String name;
        private String phone;
        private String location;
        private String bio;
        private String companyName;
        private String companyWebsite;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class UserResponse {
        private Long id;
        private String name;
        private String email;
        private User.Role role;
        private String phone;
        private String location;
        private String bio;
        private String resumeUrl;
        private String companyName;
        private String companyWebsite;
        private boolean emailVerified;
        private Integer trustScore;
        private LocalDateTime createdAt;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class EmployerAnalyticsResponse {
        private Long totalJobs;
        private Long activeJobs;
        private Long inactiveJobs;
        private Long totalApplications;
        private Long appliedApplications;
        private Long shortlistedApplications;
        private Long rejectedApplications;
        private Double shortlistRate;
        private Double responseRate;
        private Double averageApplicationsPerJob;
        private List<TrendPoint> applicationTrend;
        private List<CategoryPoint> categoryBreakdown;
        private List<JobPerformance> topJobs;

        @Data
        @AllArgsConstructor
        @NoArgsConstructor
        @Builder
        public static class TrendPoint {
            private String label;
            private Long value;
        }

        @Data
        @AllArgsConstructor
        @NoArgsConstructor
        @Builder
        public static class CategoryPoint {
            private String label;
            private Long jobs;
            private Long applications;
        }

        @Data
        @AllArgsConstructor
        @NoArgsConstructor
        @Builder
        public static class JobPerformance {
            private Long jobId;
            private String title;
            private String category;
            private Boolean active;
            private Long applications;
            private Long shortlisted;
            private Long rejected;
        }
    }
}
