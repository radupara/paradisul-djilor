# Product Mission

## Pitch

Paradisul DJilor is a multi-tenant SaaS platform that helps Romanian DJs organize and manage their client relationships and event bookings by providing a centralized dashboard for client management, automated communication tools, and a whitelabel client portal that maintains complete data isolation and professional branding.

## Users

### Primary Customers

- **Romanian DJs**: Professional DJs operating in Romania who need a centralized platform to manage multiple clients, bookings, and client communications. They require tools to organize client information, send automated reminders, and maintain a professional image with their clients.

- **Wedding Couples (Clients)**: Couples who have hired a DJ for their wedding or event. They need a simple, professional portal to provide event details, preferences, and information with them thinking they are being exposed to the DJ's personal website. They don't know that the dj is using our saas because the second domain that the clients have access to is whitelabeled with the dj's branding (a banner, a logo, a photo with the dj).

### User Personas

**Professional DJ** (22-50 years old)
- **Role:** Independent DJ or small DJ business owner
- **Context:** Manages multiple clients simultaneously, needs to track event details, send reminders, and maintain professional communication
- **Pain Points:** 
  - Scattered client information across emails, notes, and spreadsheets
  - Time-consuming manual follow-ups and reminders
  - Difficulty maintaining professional appearance when sharing generic tools
  - Risk of missing important client details or deadlines
- **Goals:** 
  - Centralize all client information in one secure platform
  - Automate routine communications and reminders
  - Present a professional, branded experience to clients
  - Reduce administrative time to focus on performance
  - Dj exports a pdf with all the details he needs (that the client provided) right in the event's date morning. In this way he will not forget any info because it's all there on the pdf. 

**Wedding Couple** (25-40 years old)
- **Role:** Clients hiring a DJ for their wedding or special event
- **Context:** Planning a major event with many details to coordinate, prefer simple interfaces
- **Pain Points:**
  - Overwhelming forms and processes
  - Need to provide the same information multiple times
  - Want a professional, trustworthy experience
  - Are afraid that the dj will forget what they want
  - they need peace of mind that they don't have to worry about the dj forgeting anything
- **Goals:**
  - They can Easily provide event details and preferences
  - Access and update information at any time
  - Feel confident their information is secure and organized
  - Feel confident that the DJ will recieve that info and will be prepared in the event's day.

**Platform Administrator** (1 account only)
- **Role:** Platform owner managing the SaaS platform
- **Context:** Needs visibility into platform usage, billing, and system health
- **Pain Points:**
  - Need to monitor platform usage and health
  - Manage subscriptions and billing across many DJs
  - Communicate important updates to all DJ's via email sent from the plaform.
- **Goals:**
  - Monitor platform adoption and revenue
  - Manage subscriptions and payments efficiently
  - Maintain platform stability and user satisfaction
  - Has an overall view of the business, the platform users, and it's growth
  - More metrics will be added in the future.

## The Problem

### Disorganized Client Management

Romanian DJs currently manage client information across multiple disconnected systems—emails, spreadsheets, notes, and memory. This leads to missed details, forgotten follow-ups, and a lack of professionalism. DJs spend excessive time on administrative tasks instead of focusing on their craft, and clients experience inconsistent communication and unprofessional interactions.

**Our Solution:** A dedicated multi-tenant platform that provides complete data isolation, automated workflows, and a whitelabel client portal. DJs get a centralized dashboard with all client information, automated email reminders, and professional client-facing tools. Clients receive a simple, branded portal that feels like an extension of the DJ's professional services.

### Lack of Professional Branding for Client Interactions

When DJs share generic tools or platforms with clients, it undermines their professional image. Clients see platform branding instead of feeling like they're working directly with their DJ's professional service.

**Our Solution:** A dual-domain architecture with complete whitelabeling. DJs use the main platform (djplatform.com), while clients interact exclusively through a generic, professional domain (event-portal.ro) that never exposes the platform branding. This creates the impression that clients are using a custom portal provided by their DJ.

## Differentiators

### Complete Multi-Tenant Data Isolation

Unlike generic CRM or project management tools, Paradisul DJilor provides true multi-tenant architecture where each DJ's data is stored in a completely isolated database schema. This guarantees maximum privacy and security—no DJ can ever access another DJ's data, and clients can only access their own information.

### Whitelabel Client Experience

Unlike platforms that expose their branding to end clients, Paradisul DJilor uses a dual-domain architecture that completely hides the platform from clients. Clients interact with a professional, generic portal (event-portal.ro) that feels like a custom service provided by their DJ, not a third-party platform.

### Industry-Specific Workflow Automation

Unlike generic tools, Paradisul DJilor is built specifically for DJ-client relationships in the event industry. It includes automated reminder emails where DJ's prepare a template that will be sent automaticly to it's clients (3 months before, 1 month before and 1 week before the event), 
event calendar synchronization, PDF export for event sheets.

### Flexible Payment Model

Unlike platforms with rigid monthly pricing, Paradisul DJilor offers a flexible payment model: pay-per-use for each client added (wedding couple), and a free trial that allows new DJs to manage one client for free before committing.

## Key Features

### Core Features

- **Multi-Tenant Architecture:** Each DJ account is completely isolated with their own database schema (tenant_xxx). A DJ's data cannot be accessed by any other DJ, guaranteeing maximum privacy and confidentiality.

- **Clients Dashboard:** Centralized dashboard where DJs can view, add, and manage all their clients in one place. Each client is stored in the DJ's isolated tenant schema.

- **Client Portal (Whitelabel):** A professional, single-page portal for clients (wedding couples) accessible via event-portal.ro (may change in the future). Clients can log in and fill out event details across organized tabs (Bride, Groom, Godparents, Invitations, Songs, Wedding Day) with auto-save functionality.

- **Dual-Domain Architecture:** Two distinct domains (djplatform.com for DJs, event-portal.ro for clients) pointing to the same application, providing clear separation and complete whitelabeling for client interactions.

### Collaboration Features

- **Real-Time Notifications:** Instant alert system with notification bell to keep DJs informed of client updates, upcoming events, and important activities.

- **Email Automation:** DJs can configure automatic reminder emails to be sent to clients, reducing manual follow-up work and ensuring consistent communication.

- **Email Templates:** Creation and management of reusable email templates for common communications with clients.

- **Calendar Sync:** Events can be synchronized with Google Calendar and Apple Calendar, allowing DJs to manage their schedule in their preferred calendar application.

### Advanced Features

- **PDF Export:** Quickly generate professional event sheets in PDF format for easy printing and sharing.

- **Automatic Payments:** Integration with Stripe for simple and secure subscription management, including monthly DJ subscriptions and pay-per-client processing.

- **Three Interface Types:** 
  - **Super Admin:** Platform owner interface for viewing all DJs and clients in a tree view, managing subscriptions, billing, and sending announcements
  - **DJ Dashboard:** Complete client management, calendar, templates, and billing interface
  - **Client Portal:** Simple, whitelabel interface for clients to provide event information

- **Flexible Payment Models:** 
  - Pay-per-use model (each new client requires payment before tenant creation)
  - Free trial (one free client for new DJs)

