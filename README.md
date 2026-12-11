# QueueEase – Smart Appointment & Queue Management System

QueueEase is a full-stack web application that lets customers book appointments online across hospitals, salons, banks, government offices, and other service centres, receive an automatic digital queue token (e.g., `T-001`, `T-002`), and monitor their live queue position and estimated waiting time without physically waiting in line.

---

## 1. Key Features

- **JWT Authentication & Role-Based Authorization**: Separate portals and protected APIs for `CUSTOMER`, `STAFF`, and `ADMIN`.
- **Service Centre Discovery**: Browse and filter service centres by category (`HOSPITAL`, `SALON`, `BANK`, `GOVERNMENT`, `OTHER`), city, and keyword.
- **Concurrency-Safe Token Generation**: Sequential tokens (`T-001`, `T-002`, ...) reset automatically per service and date. Simultaneous booking requests are serialized using database transactions, `PESSIMISTIC_WRITE` row locking, and unique constraints so duplicate tokens can never occur.
- **Single Active Serving Guarantee**: Only one appointment per queue can be in `SERVING` status at a time (enforced both in service logic and by a database unique constraint on `(queue_id, active_serving_marker)`).
- **Live Queue Tracking & Wait-Time Estimation**: Customers see who is currently serving, how many people are ahead of them, their queue position, and estimated waiting time based on service duration.
- **Appointment Cancellation**: Customers can cancel eligible `WAITING` appointments; `SERVING` or `COMPLETED` bookings cannot be cancelled.
- **Staff Queue Console**: Front-desk staff view assigned queues, call the next waiting customer, mark appointments as completed, or skip absent customers.
- **Admin Dashboard**: View daily statistics, create/edit/deactivate service centres, manage services, create/assign staff accounts, monitor all appointments, and open/close queues.
- **Sample Demo Data**: Automatically seeds realistic centres, services, queues, appointments, and demo accounts on first startup when the database is empty.

---

## 2. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 17, Spring Boot 3.3.5, Spring Web, Spring Data JPA, Hibernate, Spring Security, JJWT (`0.12.6`), Jakarta Validation, Maven |
| **Database** | MySQL 8.x (with H2 in MySQL compatibility mode for automated integration tests) |
| **Frontend** | React 19, Vite, JavaScript (ES6+), HTML5, CSS3, Axios, React Router v7, Lucide Icons |
| **Dev & Testing Tools** | Eclipse-compatible Maven project, MySQL Workbench / CLI, Postman (`postman/QueueEase.postman_collection.json`), JUnit 5 + MockMvc, ESLint |

---

## 3. Project Structure

```text
vite-project/
├── backend/                          # Spring Boot 3 Maven backend (importable in Eclipse)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/queueease/
│       │   ├── config/               # SecurityConfig, CorsConfig, DataSeeder
│       │   ├── controller/           # REST controllers (thin HTTP layer)
│       │   ├── dto/                  # Request/Response DTOs with validation
│       │   ├── entity/               # JPA entities (User, ServiceCentre, Service, Queue, Appointment)
│       │   ├── exception/            # Custom exceptions & GlobalExceptionHandler
│       │   ├── repository/           # Spring Data JPA repositories & locking queries
│       │   ├── security/             # JwtUtil, JwtAuthenticationFilter, UserDetails
│       │   └── service/              # Transactional business logic
│       ├── main/resources/
│       │   └── application.properties
│       └── test/                     # JUnit 5 + MockMvc + concurrency integration tests
├── database/
│   ├── schema.sql                    # Normalized MySQL schema DDL
│   └── seed.sql                      # Optional manual SQL sample data
├── postman/
│   └── QueueEase.postman_collection.json
├── src/                              # React frontend
│   ├── api/                          # Axios client & domain endpoint wrappers
│   ├── components/                   # Navbar, ProtectedRoute, StatusBadge, UiStates
│   ├── context/                      # AuthContext
│   ├── pages/                        # All 15 Customer, Staff, Admin & Public pages
│   └── utils/                        # Role navigation helpers
├── .env.example                      # Sample environment variables (never commit .env)
└── README.md
```

---

## 4. Architecture Explanation

QueueEase follows a classic **3-tier / layered architecture**:

1. **Presentation Layer (React SPA)**:
   - Communicates with the backend exclusively via JSON over REST (`Axios`).
   - Attaches the JWT token (`Authorization: Bearer <token>`) on every authenticated request.
   - `ProtectedRoute` enforces role-aware navigation on the client, while Spring Security enforces true security on the server.
2. **Controller Layer (`com.queueease.controller`)**:
   - Receives HTTP requests, runs `@Valid` input validation, extracts the authenticated user (`@AuthenticationPrincipal`), and delegates immediately to the service layer. Controllers contain **no business logic**.
3. **Service Layer (`com.queueease.service`)**:
   - Executes business rules inside `@Transactional` boundaries, manages pessimistic locking (`QueueHelperService`) during token allocation and queue progression, and maps entities to DTOs.
4. **Data Access Layer (`com.queueease.repository` & `com.queueease.entity`)**:
   - Uses Spring Data JPA + Hibernate to persist normalized entities to MySQL.
5. **Cross-Cutting Concerns**:
   - `GlobalExceptionHandler` turns validation failures, conflicts (`409`), not-found errors (`404`), and auth failures (`401`/`403`) into consistent JSON error payloads.

---

## 5. Database Schema Explanation

Five normalized tables form the relational schema (see [`database/schema.sql`](database/schema.sql)):

1. **`service_centres`**: Stores centres (`name`, `category`, `address`, `city`, `phone`, `opening_time`, `closing_time`, `active`).
2. **`users`**: Stores `CUSTOMER`, `STAFF`, and `ADMIN` accounts (`email` is unique; `assigned_centre_id` links `STAFF` to a `service_centres` row).
3. **`services`**: Services offered by a centre (`service_centre_id` FK, `estimated_duration_minutes`, `max_daily_tokens`). Unique constraint `(service_centre_id, name)`.
4. **`queues`**: One row per `(service_id, queue_date)` with `status` (`OPEN`/`CLOSED`), `last_token_number`, and optional `assigned_staff_id`. Unique constraint `(service_id, queue_date)` ensures token numbering resets cleanly per service and date.
5. **`appointments`**: Bookings linking `customer_id`, `service_centre_id`, `service_id`, and `queue_id` with `token_sequence` (`1, 2, ...`), `token_number` (`T-001`, `T-002`, ...), `status` (`WAITING`, `SERVING`, `COMPLETED`, `SKIPPED`, `CANCELLED`), and `active_serving_marker`.
   - `uk_appt_queue_token_seq (queue_id, token_sequence)` and `uk_appt_queue_token_num (queue_id, token_number)` prevent duplicate tokens.
   - `uk_appt_one_serving (queue_id, active_serving_marker)` (where `active_serving_marker = 1` only when `status = 'SERVING'` and `NULL` otherwise) guarantees at most one `SERVING` customer per queue.

---

## 6. Setup & Running Locally

### Prerequisites
- **Java 17+** (`java -version`)
- **Maven 3.9+** (`mvn -version`)
- **Node.js 18+** & **npm** (`node -v`, `npm -v`)
- **MySQL 8.x** running on port `3306`

### Step 1: Configure MySQL Database
Option A — Automatic database creation:
Spring Boot is configured with `createDatabaseIfNotExist=true` and `spring.jpa.hibernate.ddl-auto=update`.

Option B — Create schema manually using MySQL CLI or Workbench:
```sql
SOURCE database/schema.sql;
```

### Step 2: Configure Environment Variables (Never Commit Passwords)
Set your MySQL credentials and JWT secret in your terminal before starting the backend (or create `backend/src/main/resources/application-local.properties`, which is gitignored):

**Windows PowerShell:**
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/queueease?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
$env:JWT_SECRET="replace-with-a-strong-random-secret-key-at-least-32-chars"
```

### Step 3: Run Backend (Spring Boot)
```powershell
cd backend
mvn spring-boot:run
```
Backend starts on `http://localhost:8080`. On first run against an empty database, `DataSeeder` automatically creates demo users, 5 service centres, 12 services, today's open queues, and sample appointments.

To import into **Eclipse**:
`File -> Import -> Maven -> Existing Maven Projects -> Select the 'backend' folder -> Finish`.

### Step 4: Run Frontend (React + Vite)
In a new terminal at the project root:
```powershell
npm install
npm run dev
```
(On Windows PowerShell if `npm` script execution is restricted, use `npm.cmd install` and `npm.cmd run dev`.)

Open `http://localhost:5173` in your browser.

---

## 7. Demo Login Credentials

Use these seeded accounts (or click the **Quick Demo Accounts** buttons on the `/login` page):

| Role | Email | Password | Portal |
| --- | --- | --- | --- |
| **Customer** | `alice@example.com` | `Customer@123` | `/customer/dashboard` |
| **Customer 2** | `rahul@example.com` | `Customer@123` | `/customer/dashboard` |
| **Staff (Hospital)** | `staff.hospital@queueease.com` | `Staff@123` | `/staff/dashboard` |
| **Staff (Bank)** | `staff.bank@queueease.com` | `Staff@123` | `/staff/dashboard` |
| **Admin** | `admin@queueease.com` | `Admin@123` | `/admin/dashboard` |

*(You can override these demo passwords via `DEMO_ADMIN_PASSWORD`, `DEMO_STAFF_PASSWORD`, and `DEMO_CUSTOMER_PASSWORD` environment variables.)*

---

## 8. REST API Documentation

Base URL: `http://localhost:8080/api` (also available in [`postman/QueueEase.postman_collection.json`](postman/QueueEase.postman_collection.json)).

### Authentication & Health
- `GET /health` — Public health check
- `POST /auth/register` — Register a new `CUSTOMER` (`{ fullName, email, phone, password }`)
- `POST /auth/login` — Authenticate and receive JWT (`{ email, password }`)
- `GET /auth/me` — Get current authenticated user profile (Bearer token)

### Public Centres & Queue Status
- `GET /centres?category=&city=&search=` — List active service centres with active services
- `GET /centres/{id}` — Service centre details & services
- `GET /centres/{id}/services` — Active services for a centre
- `GET /queues/status?serviceId=&date=` — Live queue status & estimated wait for new booking

### Customer Appointments (Authenticated)
- `POST /appointments` — Book appointment & generate token (`{ serviceId, appointmentDate, notes }`)
- `GET /appointments/my` — List customer's appointments with live queue position & wait time
- `GET /appointments/{id}` — Single appointment details & live queue status
- `PUT /appointments/{id}/cancel` — Cancel an appointment in `WAITING` status

### Staff Queue Management (`STAFF` or `ADMIN`)
- `GET /staff/queues?date=YYYY-MM-DD` — Queues assigned to the logged-in staff/centre
- `GET /staff/queues/{queueId}/details` — Currently serving, waiting list, and history
- `POST /staff/queues/{queueId}/call-next` — Move next `WAITING` token to `SERVING`
- `POST /staff/appointments/{appointmentId}/complete` — Mark `SERVING` token as `COMPLETED`
- `POST /staff/appointments/{appointmentId}/skip` — Mark `WAITING` or `SERVING` token as `SKIPPED`

### Admin Operations (`ADMIN` only)
- `GET /admin/stats` — Dashboard KPI counts
- `GET /admin/centres`, `POST /admin/centres`, `PUT /admin/centres/{id}`, `PATCH /admin/centres/{id}/status`
- `GET /admin/services`, `POST /admin/services`, `PUT /admin/services/{id}`, `PATCH /admin/services/{id}/status`
- `GET /admin/staff`, `POST /admin/staff`, `PUT /admin/staff/{id}`
- `GET /admin/appointments?date=&centreId=&serviceId=&status=`
- `GET /admin/queues?date=&centreId=&status=`
- `POST /admin/queues/open`, `PATCH /admin/queues/{id}/open`, `PATCH /admin/queues/{id}/close`, `PATCH /admin/queues/{id}/assign-staff`

---

## 9. Running Tests

### Backend Automated Tests (JUnit 5 + MockMvc + Concurrency Test)
```powershell
cd backend
mvn test
```
Tests run against an in-memory H2 database configured in `MODE=MySQL` and verify:
- Role-based authorization (`401` unauthenticated, `403` forbidden across roles)
- Full end-to-end appointment booking, token reset per service and date, queue progression (`SERVING` -> `COMPLETED`), cancellation rules, and queue closing
- 10-thread simultaneous booking concurrency test verifying zero duplicate tokens (`T-001`..`T-010`)

### Frontend Lint & Production Build
```powershell
npm.cmd run lint
npm.cmd run build
```

---

## 10. Capturing Screenshots (for Portfolio / Demo)

1. Start both backend (`mvn spring-boot:run`) and frontend (`npm run dev`).
2. Open `http://localhost:5173` in Chrome/Edge.
3. Capture screenshots of:
   - **Home & Browse Centres**: `/` and `/centres`
   - **Booking & Digital Token Confirmation**: `/book` and `/appointments/:id/confirmation`
   - **Customer Live Queue Tracker**: `/queue-tracking`
   - **Staff Queue Counter**: Login as `staff.hospital@queueease.com` -> `/staff/queues`
   - **Admin Dashboard**: Login as `admin@queueease.com` -> `/admin/dashboard`

---

## 11. Uploading to GitHub

Before pushing, verify `.env` and `application-local.properties` are NOT staged (they are listed in `.gitignore`):

```powershell
git init
git status
git add .
git commit -m "Build QueueEase smart appointment and queue management system"
git branch -M main
git remote add origin https://github.com/<your-username>/queueease.git
git push -u origin main
```

---

## 12. Interview Guide (Simple Explanation for Java Freshers)

- **How does QueueEase prevent duplicate token numbers if two users click "Book" at the exact same time?**
  We store one `Queue` row per `(service_id, queue_date)`. When booking, the backend wraps the operation in `@Transactional`, acquires a pessimistic write lock (`SELECT ... FOR UPDATE`) on that `Queue` row, increments `last_token_number`, and formats `T-001`, `T-002`, etc. As a second line of defense, the `appointments` table has a unique constraint on `(queue_id, token_sequence)` and `(queue_id, token_number)`.
- **How do you guarantee only one customer is `SERVING` in a queue at a time?**
  The service checks if a `SERVING` appointment already exists before calling the next customer, locks the `Queue` row, and the `appointments` table also enforces a unique constraint on `(queue_id, active_serving_marker)` where `active_serving_marker = 1` only when `status = 'SERVING'`.
- **How is estimated waiting time calculated?**
  `peopleAhead * service.estimatedDurationMinutes + remainingTimeOfCurrentlyServingCustomer`.
- **How is security implemented?**
  Stateless JWT authentication using Spring Security filters (`OncePerRequestFilter`), BCrypt password hashing, and role-based endpoint protection (`ADMIN`, `STAFF`, `CUSTOMER`).
#   Q u e u e E a s e _ M a n a g e m e n t  
 