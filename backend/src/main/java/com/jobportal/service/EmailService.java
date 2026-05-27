package com.jobportal.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Job Portal - Your Verification Code");
        message.setText("Hello,\n\nYour OTP for email verification is: " + otp + "\n\nThis OTP will expire in 10 minutes.\n\nThank you,\nJob Portal Team");
        mailSender.send(message);
    }
}
