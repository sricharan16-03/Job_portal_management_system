package com.jobportal.dto;

import com.jobportal.entity.Application;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ApplicationResponse {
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
