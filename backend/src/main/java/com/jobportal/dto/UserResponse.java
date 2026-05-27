package com.jobportal.dto;

import com.jobportal.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class UserResponse {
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
