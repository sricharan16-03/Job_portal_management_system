package com.jobportal.dto;

import lombok.Data;

@Data
public class GoogleAuthRequest {
    private String idToken;
    private String name;
    private String email;
    private String googleUid;
}
