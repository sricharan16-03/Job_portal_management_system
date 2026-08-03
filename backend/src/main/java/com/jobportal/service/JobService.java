package com.jobportal.service;

import com.jobportal.dto.ApiModels.EmployerAnalyticsResponse;
import com.jobportal.dto.ApiModels.JobRequest;
import com.jobportal.dto.ApiModels.JobResponse;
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

import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;

    public List<JobResponse> getAllJobs(String category, String location, String experience, String keyword) {
        List<Job> jobs;
        boolean hasFilter = (category != null && !category.isEmpty()) ||
                           (location != null && !location.isEmpty()) ||
                           (experience != null && !experience.isEmpty()) ||
                           (keyword != null && !keyword.isEmpty());

        if (hasFilter) {
            jobs = jobRepository.filterJobs(
                    (category != null && !category.isEmpty()) ? category : null,
                    (location != null && !location.isEmpty()) ? location : null,
                    (experience != null && !experience.isEmpty()) ? experience : null,
                    (keyword != null && !keyword.isEmpty()) ? keyword : null
            );
        } else {
            jobs = jobRepository.findByActiveTrue();
        }

        return jobs.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));
        return toResponse(job);
    }

    public JobResponse createJob(String email, JobRequest request) {
        User employer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .skills(request.getSkills())
                .salary(request.getSalary())
                .category(request.getCategory())
                .location(request.getLocation())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .experience(request.getExperience())
                .employer(employer)
                .active(true)
                .build();

        return toResponse(jobRepository.save(job));
    }

    public JobResponse updateJob(Long id, String email, JobRequest request) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));

        if (!job.getEmployer().getEmail().equals(email)) {
            throw new AccessDeniedException("You do not own this job posting");
        }

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setSkills(request.getSkills());
        job.setSalary(request.getSalary());
        job.setCategory(request.getCategory());
        job.setLocation(request.getLocation());
        job.setLatitude(request.getLatitude());
        job.setLongitude(request.getLongitude());
        job.setExperience(request.getExperience());

        return toResponse(jobRepository.save(job));
    }

    public void deleteJob(Long id, String email) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        if (!job.getEmployer().getEmail().equals(email) && user.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You do not own this job posting");
        }

        job.setActive(false);
        jobRepository.save(job);
    }

    public List<JobResponse> getMyJobs(String email) {
        User employer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return jobRepository.findByEmployer(employer).stream().map(this::toResponse).collect(Collectors.toList());
    }

    public EmployerAnalyticsResponse getEmployerAnalytics(String email) {
        User employer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        List<Job> employerJobs = jobRepository.findByEmployer(employer);
        List<Application> applications = applicationRepository.findByJobEmployer(employer);

        long totalJobs = employerJobs.size();
        long activeJobs = employerJobs.stream().filter(job -> Boolean.TRUE.equals(job.getActive())).count();
        long inactiveJobs = totalJobs - activeJobs;
        long totalApplications = applications.size();
        long shortlisted = applications.stream().filter(application -> application.getStatus() == Application.Status.SHORTLISTED).count();
        long rejected = applications.stream().filter(application -> application.getStatus() == Application.Status.REJECTED).count();
        long applied = applications.stream().filter(application -> application.getStatus() == Application.Status.APPLIED).count();
        long responded = shortlisted + rejected;

        double shortlistRate = totalApplications == 0 ? 0 : (shortlisted * 100.0) / totalApplications;
        double responseRate = totalApplications == 0 ? 0 : (responded * 100.0) / totalApplications;
        double averageApplicationsPerJob = totalJobs == 0 ? 0 : (double) totalApplications / totalJobs;

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);
        LinkedHashMap<YearMonth, Long> trendBuckets = new LinkedHashMap<>();
        YearMonth currentMonth = YearMonth.now();
        for (int offset = 5; offset >= 0; offset--) {
            YearMonth bucket = currentMonth.minusMonths(offset);
            trendBuckets.put(bucket, 0L);
        }

        for (Application application : applications) {
            if (application.getAppliedAt() == null) {
                continue;
            }
            YearMonth bucket = YearMonth.from(application.getAppliedAt());
            if (trendBuckets.containsKey(bucket)) {
                trendBuckets.put(bucket, trendBuckets.get(bucket) + 1);
            }
        }

        List<EmployerAnalyticsResponse.TrendPoint> applicationTrend = trendBuckets.entrySet().stream()
                .map(entry -> EmployerAnalyticsResponse.TrendPoint.builder()
                        .label(entry.getKey().format(formatter))
                        .value(entry.getValue())
                        .build())
                .collect(Collectors.toList());

        Map<Long, List<Application>> applicationsByJobId = applications.stream()
                .collect(Collectors.groupingBy(application -> application.getJob().getId()));

        List<EmployerAnalyticsResponse.CategoryPoint> categoryBreakdown = employerJobs.stream()
                .collect(Collectors.groupingBy(
                        job -> job.getCategory() == null || job.getCategory().isBlank() ? "Uncategorized" : job.getCategory(),
                        Collectors.toList()
                ))
                .entrySet().stream()
                .map(entry -> {
                    long categoryApplications = entry.getValue().stream()
                            .mapToLong(job -> applicationsByJobId.getOrDefault(job.getId(), List.of()).size())
                            .sum();
                    return EmployerAnalyticsResponse.CategoryPoint.builder()
                            .label(entry.getKey())
                            .jobs((long) entry.getValue().size())
                            .applications(categoryApplications)
                            .build();
                })
                .sorted(Comparator
                        .comparingLong(EmployerAnalyticsResponse.CategoryPoint::getApplications)
                        .reversed()
                        .thenComparing(Comparator.comparingLong(EmployerAnalyticsResponse.CategoryPoint::getJobs).reversed())
                        .thenComparing(EmployerAnalyticsResponse.CategoryPoint::getLabel))
                .collect(Collectors.toList());

        List<EmployerAnalyticsResponse.JobPerformance> topJobs = employerJobs.stream()
                .map(job -> {
                    List<Application> jobApplications = applicationsByJobId.getOrDefault(job.getId(), List.of());
                    long jobShortlisted = jobApplications.stream().filter(application -> application.getStatus() == Application.Status.SHORTLISTED).count();
                    long jobRejected = jobApplications.stream().filter(application -> application.getStatus() == Application.Status.REJECTED).count();
                    return EmployerAnalyticsResponse.JobPerformance.builder()
                            .jobId(job.getId())
                            .title(job.getTitle())
                            .category(job.getCategory())
                            .active(job.getActive())
                            .applications((long) jobApplications.size())
                            .shortlisted(jobShortlisted)
                            .rejected(jobRejected)
                            .build();
                })
                .sorted(Comparator
                        .comparingLong(EmployerAnalyticsResponse.JobPerformance::getApplications)
                        .reversed()
                        .thenComparing(Comparator.comparing((EmployerAnalyticsResponse.JobPerformance j) -> Boolean.TRUE.equals(j.getActive())).reversed())
                        .thenComparing(EmployerAnalyticsResponse.JobPerformance::getJobId, Comparator.reverseOrder()))
                .limit(5)
                .collect(Collectors.toList());

        return EmployerAnalyticsResponse.builder()
                .totalJobs(totalJobs)
                .activeJobs(activeJobs)
                .inactiveJobs(inactiveJobs)
                .totalApplications(totalApplications)
                .appliedApplications(applied)
                .shortlistedApplications(shortlisted)
                .rejectedApplications(rejected)
                .shortlistRate(shortlistRate)
                .responseRate(responseRate)
                .averageApplicationsPerJob(averageApplicationsPerJob)
                .applicationTrend(applicationTrend)
                .categoryBreakdown(categoryBreakdown)
                .topJobs(topJobs)
                .build();
    }

    private JobResponse toResponse(Job job) {
        long appCount = applicationRepository.countByJob(job);
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .skills(job.getSkills())
                .salary(job.getSalary())
                .category(job.getCategory())
                .location(job.getLocation())
                .latitude(job.getLatitude())
                .longitude(job.getLongitude())
                .experience(job.getExperience())
                .active(job.getActive())
                .employerId(job.getEmployer().getId())
                .employerName(job.getEmployer().getName())
                .companyName(job.getEmployer().getCompanyName())
                .applicationCount(appCount)
                .createdAt(job.getCreatedAt())
                .build();
    }
}
