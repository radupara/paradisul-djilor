# Tech Stack

## Framework & Runtime

- **Application Framework:** Spring Boot (Java)
- **Language/Runtime:** Java (JDK 17+)
- **Package Manager:** Maven (for Java dependencies), npm (for frontend)

## Frontend

- **JavaScript Framework:** Angular 18+
- **TypeScript:** TypeScript 5.4.5
- **CSS Framework:** SCSS (Sass)
- **UI Components:** Standalone Components (Angular), Custom components
- **Animation Library:** GSAP 3.13.0
- **Internationalization:** @ngx-translate/core 17.0.0, @ngx-translate/http-loader 17.0.0
- **State Management:** RxJS 7.8.1
- **Build Tool:** Angular CLI 18.2.21, @angular-devkit/build-angular 18.0.0

## Backend

- **Framework:** Spring Boot
- **Language:** Java
- **Security:** Spring Security with JWT (JSON Web Tokens)
- **API Architecture:** RESTful APIs
- **Multi-Tenancy:** Schema-based multi-tenant architecture (PostgreSQL schemas)
- **Hosting:** This backend is hosted on another hosting server than the frontend. Frontend will be on vercel. Vercel does not suport java spring. Communication: HTTPS with JWT tokens in Authorization headers.
CORS: Configured on Spring Boot to allow requests from your Vercel domains.
Environment: API URL configured per environment (dev vs production).

## Database & Storage

- **Database:** PostgreSQL
- **ORM/Query Builder:** Spring Data JPA / Hibernate
- **Caching:** Redis (planned for future implementation - to be evaluated for applicable use cases)
- **Multi-Tenant Strategy:** Schema-based isolation (tenant_xxx schemas)

## Authentication & Security

- **Authentication:** JWT (JSON Web Tokens)
- **Security Framework:** Spring Security
- **Password Management:** Spring Security password encoding
- **Role-Based Access Control:** Three roles - Super Admin, DJ, Client
- **Session Management:** Stateless JWT-based sessions

## Payment Processing

- **Payment Gateway:** Stripe
- **Payment Models:** 
  - Pay-per-use (per client)
  - Free trial for the dj's first wedding couple.

## Email Services

- **Email Sending:** To be determined (Spring Mail or third-party service like SendGrid/Postmark)-whatever is free. The one offered by hosting also works.
- **Email Templates:** Custom template system for automated reminders and communications.

## Testing & Quality

- **Frontend Testing:** none, just visual.
- **Backend Testing:** JUnit, Spring Boot Test (to be implemented)
- **Linting/Formatting:** ESLint, Prettier (for frontend), Checkstyle for backend

## Deployment & Infrastructure

- **Hosting:** To be determined (AWS, Azure, or similar cloud provider)
- **CI/CD:** To be determined (GitHub Actions, GitLab CI, or similar)
- **Domain Architecture:** 
  - Primary domain: djplatform.com (for DJs)
  - Client domain: event-portal.ro (whitelabel for clients)
  - Both domains point to same server/application

## Third-Party Services & Integrations

- **Calendar Sync:** Google Calendar API, Apple Calendar (CalDAV)
- **PDF Generation:** To be determined (iText, Apache PDFBox, or similar)
- **File Storage:** There are not to many files to store, To be determined (AWS S3, Azure Blob Storage, or similar)(hosting service)
- **Monitoring:** To be determined (Sentry, Datadog, or similar - optional, for future)

## Development Tools

- **Version Control:** Git
- **Package Management:** 
  - Frontend: npm, package-lock.json
  - Backend: Maven, pom.xml
- **Image Processing:** Sharp 0.34.5 (for image optimization)

## Internationalization

- **Supported Languages:** Romanian (RO), English (EN)
- **Translation Management:** JSON-based translation files (en.json, ro.json)
- **Frontend i18n:** @ngx-translate

## Architecture Patterns

- **Multi-Tenancy:** Schema-based isolation (each DJ gets tenant_xxx schema)
- **Domain Routing:** Domain-based request routing for dual-domain architecture
- **API Design:** RESTful API design principles
- **Frontend Architecture:** Standalone Components, Feature-based structure

## Future Considerations

- **Caching Strategy:** Redis implementation for performance optimization (to be evaluated)(only if needed)
- **Monitoring & Analytics:** System monitoring and metrics dashboard (optional, for Super Admin)
- **Real-Time Features:** WebSocket or Server-Sent Events for real-time notifications
- **Search Functionality:** Full-text search capabilities (PostgreSQL full-text search or Elasticsearch)

