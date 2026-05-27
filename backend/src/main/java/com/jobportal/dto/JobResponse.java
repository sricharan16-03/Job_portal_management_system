package com.jobportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class JobResponse {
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
