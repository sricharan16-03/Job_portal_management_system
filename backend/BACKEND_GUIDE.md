# Backend Guide

This backend is a Spring Boot REST API for a job portal. It keeps the code in a small, easy-to-explain structure:

1. `controller` classes define API endpoints.
2. `service` classes contain business logic.
3. `repository` interfaces talk to MySQL using Spring Data JPA.
4. `entity` classes map Java objects to database tables.
5. `dto/ApiModels.java` contains all request and response objects used by the API.
6. `security` contains JWT login protection.

## Main Features

- Auth: register, login, and Google auth.
- Jobs: list jobs, search/filter jobs, create/update/delete employer jobs.
- Applications: students apply, employers review, admins see all applications.
- Users: profile update, resume upload, admin stats, public stats, email OTP verification.
- Employer analytics: totals, monthly application trend, category breakdown, and top jobs.

## Request Flow

Example: student applies for a job.

1. Frontend calls `POST /api/applications`.
2. `ApplicationController` receives the request.
3. Spring Security checks the JWT and confirms the user has `STUDENT` role.
4. `ApplicationService` checks that the student and job exist and prevents duplicate applications.
5. `ApplicationRepository` saves the application in MySQL.
6. The service returns an `ApplicationResponse` DTO to the frontend.

## Files To Explain In An Interview

- `JobPortalApplication.java`: starts the Spring Boot app.
- `entity/User.java`, `entity/Job.java`, `entity/Application.java`: database tables and relationships.
- `repository/*Repository.java`: database operations.
- `controller/*Controller.java`: API routes.
- `service/*Service.java`: project logic.
- `security/JwtAuthFilter.java` and `security/JwtUtil.java`: JWT validation.
- `config/SecurityConfig.java`: public vs protected routes.
- `dto/ApiModels.java`: request and response shapes.

## Security Summary

Users log in and receive a JWT. The frontend sends it in the `Authorization: Bearer <token>` header. `JwtAuthFilter` reads the token, validates it, and tells Spring Security which user is making the request. Role annotations like `@PreAuthorize("hasRole('STUDENT')")` protect routes.

## Database Summary

- One `User` can be a student, employer, or admin.
- One employer can post many jobs.
- One student can submit many applications.
- Each application belongs to one student and one job.

## How To Run

From the backend folder:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```
