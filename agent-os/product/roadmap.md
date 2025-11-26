# Product Roadmap

1. [ ] **Multi-Tenant Database Architecture** — Implement PostgreSQL database with schema-based multi-tenancy. Create tenant isolation system where each DJ gets a unique schema (tenant_xxx). Set up database migrations and schema creation logic. `L`

2. [ ] **Authentication & Authorization System** — Implement JWT-based authentication with Spring Security. Create three distinct user roles (Super Admin, DJ, Client) with role-based access control. Implement secure password management and session handling. `L`

3. [ ] **DJ Registration & Onboarding** — Build registration flow for new DJs on djplatform.com. Implement account creation, email verification, and initial tenant schema setup. Include free trial activation (one free client). `M`

4. [ ] **DJ Dashboard - Core Interface** — Create main DJ dashboard with overview of upcoming events and client updates. Implement navigation structure with sections for Dashboard, Clients, Events, Templates, Email Settings, and Billing. `M`

5. [ ] **Client Management System** — Build client creation and management interface for DJs. Implement client list view, client detail pages, and client creation form. Ensure all client data is stored in the DJ's isolated tenant schema. `M`

6. [ ] **Dual-Domain Routing & Whitelabel System** — Implement domain-based routing in Spring Boot to detect request origin (djplatform.com vs event-portal.ro) and serve appropriate interfaces. Configure whitelabel client portal that hides platform branding but utilises DJ branding like the dj name and a photo or logo. `M`

7. [ ] **Client Portal - Single Page Interface** — Build whitelabel client portal accessible via event-portal.ro. Create tabbed interface (Bride, Groom, Godparents, Invitations, Songs, Wedding Day) with auto-save functionality. Implement client login and password reset flows. Add DJ branding like the dj name and a photo or logo on the login page. This photo should be added by the dj in his dashboard and it's saved in the database. `L`

8. [ ] **Client Invitation System** — Implement unique invitation link generation (event-portal.ro/invite/xxx) when DJ creates a new client. Build email sending system for client invitations with activation links. `S`

9. [ ] **Events Calendar System** — Create calendar view for DJs to add, view, and edit events. Implement event CRUD operations with proper tenant isolation. Build event detail pages with all relevant information. `M`

10. [ ] **Calendar Synchronization** — Implement Google Calendar and Apple Calendar sync functionality. Allow DJs to export events to external calendars and sync updates bidirectionally. `M`

11. [ ] **Email Template Management** — Build email template creation and management system for DJs. Allow DJs to create, edit, and delete reusable email templates for client communications. `S`

12. [ ] **Email Automation System** — Implement automated email reminder system. Allow DJs to configure reminder schedules and triggers. Build email sending infrastructure with template rendering. `M`

13. [ ] **Real-Time Notifications** — Implement notification system with notification bell interface. Create notification types for client updates, upcoming events, and system announcements. Build WebSocket or polling mechanism for real-time updates. `M`

14. [ ] **PDF Export Functionality** — Build PDF generation system for event sheets. Create templates for professional event documentation. Allow DJs to export client event details as PDFs. `S`

15. [ ] **Stripe Payment Integration - Pay Per Client** — Implement pay-per-use model where each new client requires payment before tenant creation. Build payment processing flow that creates client tenant only after successful payment. 24h cancellation period. In the billing dashboard for DJs add the cancelation button next to each client (visible 24h only). `M`

16. [ ] **Super Admin Interface - Overview & Statistics** — Create Super Admin dashboard with overview section showing general statistics (active DJs, revenue, platform metrics). Implement data aggregation queries across all tenants. `M`

17. [ ] **Super Admin Interface - DJ Management** — Build DJ management interface with tree view showing all DJs and their associated clients. Implement DJ list with expandable client views. Add DJ account management capabilities. `M`

18. [ ] **Super Admin Interface - Billing Management** — Create billing management interface for Super Admin to view payment history, subscription status, and revenue reports across all DJs. `S`

19. [ ] **Super Admin Interface - Announcements System** — Implement announcement functionality allowing Super Admin to write messages and send them as emails simultaneously to all active DJs. Build announcement creation interface and bulk email sending system. `S`

20. [ ] **Super Admin Interface - Settings & Reports** — Build settings and reports section for global platform configurations. Implement system monitoring and metrics dashboard (optional, can be added later). `S`

21. [ ] **Internationalization (i18n)** — Implement full internationalization support for Romanian (RO) and English (EN) languages. Ensure all interfaces support both languages with proper translation management. `M`

22. [ ] **Security Hardening & Data Protection** — Implement comprehensive security measures including input validation, SQL injection prevention, XSS protection, and secure API endpoints. Add audit logging for sensitive operations. This is imperative because the backend will be hosted on another hosting service and the frontend will be hosted on vercel, and the comunication between frontend and backend must be secure. `M`

23. [ ] **Performance Optimization & Caching Strategy** — Analyze performance bottlenecks and implement Redis caching where applicable (optional and only on suggestion and acceptance by the owner). Optimize database queries, implement connection pooling, and add caching for frequently accessed data. `M`

> Notes
> - Order items by technical dependencies and product architecture
> - Each item should represent an end-to-end (frontend + backend) functional and testable feature
> - Multi-tenant architecture and authentication must be established first as they are foundational
> - Client portal and dual-domain routing are critical for the whitelabel experience
> - Payment integrations enable monetization and should be prioritized after core functionality
> - Super Admin features can be developed in parallel with DJ features but require multi-tenant infrastructure

