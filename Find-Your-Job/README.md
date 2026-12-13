# Find Your Job – Job Portal

Full-stack job portal using Spring Boot 3.4.5, Java 17+, MySQL, HTML, CSS and JavaScript.

## Features
- Website login and account registration. Passwords are stored as BCrypt hashes.
- Session-based authentication and server-side role checks.
- Browse/search jobs and submit applications.
- Live job count from MySQL.
- Admin dashboard integrated into the same website. Admin can add/edit/delete jobs and view applications.

## Setup
1. Install JDK 17+ and MySQL.
2. Create database: `CREATE DATABASE job_portal_db;` (or let the JDBC URL create it).
3. Edit `src/main/resources/application.properties` and set your MySQL username/password, or set `DB_USERNAME` and `DB_PASSWORD`.
4. From this folder run `mvn spring-boot:run`.
5. Open `http://localhost:8080` (do not open index.html directly).

## Local admin login
Email: `admin@findyourjob.com`
Password: `ChangeMe123!`

Set a private `ADMIN_PASSWORD` environment variable before using outside local development. Optional `ADMIN_EMAIL` changes the admin email. The default account is seeded only if that email is not already registered. Normal users can register from the login screen.

## APIs
- POST `/api/auth/register`, POST `/api/auth/login`, GET `/api/auth/me`, POST `/api/auth/logout`
- GET `/api/jobs`, GET `/api/jobs/{id}`, POST/PUT/DELETE `/api/jobs` (admin writes)
- POST `/api/applications/job/{jobId}` (logged-in), GET `/api/applications` (admin)

For a public production deployment, use HTTPS, configure CSRF protection and secure cookies, rate limiting, email verification and secret management.
