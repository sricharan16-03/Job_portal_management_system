package com.jobportal.service;

import com.jobportal.dto.ApiModels.ApplicationRequest;
import com.jobportal.dto.ApiModels.ApplicationResponse;
import com.jobportal.entity.Application;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;

    public ApplicationResponse apply(String email, ApplicationRequest request) {
        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", request.getJobId()));

        if (applicationRepository.existsByStudentAndJob(student, job)) {
            throw new IllegalArgumentException("You have already applied to this job");
        }

        Application application = Application.builder()
                .student(student)
                .job(job)
                .status(Application.Status.APPLIED)
                .coverLetter(request.getCoverLetter())
                .build();

        return toResponse(applicationRepository.save(application));
    }

    public List<ApplicationResponse> getMyApplications(String email) {
        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return applicationRepository.findByStudent(student).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<ApplicationResponse> getApplicationsByJob(Long jobId, String email) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", jobId));

        if (!job.getEmployer().getEmail().equals(email)) {
            throw new AccessDeniedException("You do not own this job");
        }

        return applicationRepository.findByJob(job).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public ApplicationResponse updateStatus(Long id, String status, String email) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application", "id", id));

        if (!application.getJob().getEmployer().getEmail().equals(email)) {
            throw new AccessDeniedException("You do not own this application's job");
        }

        application.setStatus(Application.Status.valueOf(status.toUpperCase()));
        return toResponse(applicationRepository.save(application));
    }

    public List<ApplicationResponse> getAllApplications() {
        return applicationRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    private ApplicationResponse toResponse(Application app) {
        return ApplicationResponse.builder()
                .id(app.getId())
                .studentId(app.getStudent().getId())
                .studentName(app.getStudent().getName())
                .studentEmail(app.getStudent().getEmail())
                .studentResumeUrl(app.getStudent().getResumeUrl())
                .jobId(app.getJob().getId())
                .jobTitle(app.getJob().getTitle())
                .companyName(app.getJob().getEmployer().getCompanyName())
                .status(app.getStatus())
                .coverLetter(app.getCoverLetter())
                .appliedAt(app.getAppliedAt())
                .build();
    }
}
