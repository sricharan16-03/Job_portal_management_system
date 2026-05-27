package com.jobportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class EmployerAnalyticsResponse {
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
