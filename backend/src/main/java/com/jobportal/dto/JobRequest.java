package com.jobportal.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class JobRequest {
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
