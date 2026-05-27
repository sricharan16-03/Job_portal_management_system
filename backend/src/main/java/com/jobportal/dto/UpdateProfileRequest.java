package com.jobportal.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String name;
    private String phone;
    private String location;
    private String bio;
    private String companyName;
    private String companyWebsite;
}
