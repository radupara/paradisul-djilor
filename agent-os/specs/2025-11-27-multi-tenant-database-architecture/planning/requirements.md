# Spec Requirements: Multi-Tenant Database Architecture

## Initial Description

Multi-Tenant Database Architecture — Implement PostgreSQL database with schema-based multi-tenancy. Create tenant isolation system where each DJ gets a unique schema (tenant_xxx). Set up database migrations and schema creation logic.

## Requirements Discussion

### First Round Questions

**Q1:** Schema Naming Convention: I assume tenant schemas will be named `tenant_001`, `tenant_002`, etc. (sequential numbers). Is that correct, or should we use the DJ's ID (e.g., `tenant_123` where 123 is the DJ's database ID), or another naming pattern?

**Answer:** We should use the DJ's ID (e.g., tenant_123 where 123 is the DJ's database ID).

**Q2:** Schema Creation Timing: I'm thinking schemas should be created automatically when a DJ completes registration. Should we create the schema immediately upon registration, or wait until they add their first client?

**Answer:** Create the schema immediately upon registration.

**Q3:** Master Schema Structure: I assume we'll have a "public" or "master" schema that stores:
   - DJ accounts and authentication data
   - Tenant metadata (which DJ owns which schema)
   - Super Admin data
   - Platform-wide settings
   
   Is that correct, or should we store DJ accounts differently?

**Answer:** Let's go with "master" schema like you said, I think we need also a table about payments, right? Details stored for automatic payments when the DJ adds a new client.

**Q4:** Tenant Schema Tables: I'm thinking each tenant schema should contain:
   - `clients` table (wedding couples)
   - `events` table (event details)
   - `client_data` or similar tables for bride/groom/godparents/invitations/songs/wedding day data
   - Any DJ-specific settings or preferences
   
   Should all DJ-specific data go in the tenant schema, or keep some in the master schema?

**Answer:** All DJ-specific data goes in the tenant schema.

**Q5:** Database Migration Strategy: I assume we'll use Flyway or Liquibase for migrations. Should we:
   - Have base migrations that create the schema structure in each tenant schema when it's created?
   - Use the same migration files for all tenant schemas?
   - Or have a different approach?

**Answer:** I don't know how to answer, I have no idea which is best. You choose.

**Q6:** Spring Boot Schema Switching: I'm thinking we'll use Hibernate's `CurrentTenantIdentifierResolver` or a custom `AbstractRoutingDataSource` to switch schemas based on the logged-in DJ. Should we resolve the tenant from:
   - JWT token claims (tenant ID stored in token)?
   - Database lookup based on DJ ID?
   - Or another method?

**Answer:** I have no idea, let's go with JWT token claims.

**Q7:** Super Admin Access: For Super Admin to view all DJs and clients across tenants, I assume we'll:
   - Query the master schema for DJ list
   - Then dynamically switch to each tenant schema to fetch clients
   - Build the tree view from this aggregated data
   
   Is that the approach you want, or should Super Admin queries work differently?

**Answer:** Yes the approach is correct, and I want to use lazy loading, meaning that if the super admin does not expand a DJ in the tree, then the clients of that DJ will not be loaded. Only load on request, or expanding a certain DJ.

**Q8:** Security & Isolation: I assume we'll enforce tenant isolation at the application layer (Spring Security + custom filters) to ensure a DJ can never access another DJ's schema, even if they somehow manipulate requests. Should we also add database-level security (PostgreSQL row-level security), or is application-level sufficient?

**Answer:** Application-level is sufficient.

### Existing Code to Reference

**Similar Features Identified:**
No similar existing features identified for reference.

**User's Note:** All that is existing is the landing page and it's just Angular, nothing on the backend side, everything is mocked or not working on the landing page. We need to create the entire backend from scratch.

### Follow-up Questions

No follow-up questions needed - all requirements are clear.

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
No visual assets to analyze.

## Requirements Summary

### Functional Requirements

- **Schema Naming**: Use DJ's database ID for schema naming (e.g., `tenant_123` where 123 is the DJ's ID)
- **Schema Creation**: Create tenant schema immediately upon DJ registration completion
- **Master Schema**: Contains:
  - DJ accounts and authentication data
  - Tenant metadata (DJ ID to schema mapping)
  - Super Admin data
  - Platform-wide settings
  - Payment details table for automatic payments when DJ adds new clients
- **Tenant Schema Content**: All DJ-specific data stored in tenant schema:
  - `clients` table (wedding couples)
  - `events` table (event details)
  - Client data tables (bride, groom, godparents, invitations, songs, wedding day)
  - DJ-specific settings and preferences
- **Database Migrations**: Use Flyway (recommended) for managing database migrations. Same migration files applied to all tenant schemas when created.
- **Schema Resolution**: Resolve tenant schema from JWT token claims (tenant ID stored in token)
- **Super Admin Access**: 
  - Query master schema for DJ list
  - Lazy load clients - only fetch clients when Super Admin expands a DJ in the tree view
  - Dynamically switch to tenant schema to fetch clients on-demand
- **Security**: Application-level tenant isolation enforced via Spring Security and custom filters
- **Database Setup**: Provide database creation scripts (manual or automatic setup)

### Reusability Opportunities

- No existing backend code to reuse - building from scratch
- Frontend landing page exists but is Angular-only with mocked data
- Can reference frontend structure for API contract design

### Scope Boundaries

**In Scope:**
- PostgreSQL database setup with master schema
- Schema-based multi-tenancy implementation
- Tenant schema creation on DJ registration
- Database migration system (Flyway)
- Spring Boot integration for schema switching
- JWT-based tenant resolution
- Application-level security and isolation
- Super Admin cross-tenant access with lazy loading
- Database creation scripts

**Out of Scope:**
- Database-level security (PostgreSQL RLS) - application-level only
- Frontend implementation (separate spec)
- Authentication system (separate spec, but tenant ID must be in JWT)
- Payment processing logic (separate spec, but payment table structure needed)

### Technical Considerations

**Database Migration Tool:**
- **Recommendation: Flyway** - Simple, Spring Boot native support, version-controlled migrations
- Migration files will be applied to each tenant schema when created
- Base migration creates all required tables in tenant schema

**Schema Switching Approach:**
- Use Hibernate's `CurrentTenantIdentifierResolver` or Spring's `AbstractRoutingDataSource`
- Resolve tenant from JWT token claims (tenant_id field)
- Set schema context per request based on authenticated DJ

**Master Schema Tables:**
- `djs` - DJ accounts and authentication
- `tenants` - Tenant metadata (DJ ID, schema name, created date, status)
- `payments` - Payment details for automatic payments when DJ adds clients
- `super_admin` - Super Admin account(s)
- `platform_settings` - Platform-wide configuration

**Tenant Schema Tables (to be defined in migration):**
- `clients` - Wedding couples
- `events` - Event details
- Client data tables (structure to be defined in future specs)
- DJ-specific settings tables

**Database Setup:**
- User needs database creation scripts
- Can provide SQL scripts for manual setup OR automatic setup via Spring Boot/Flyway
- Need to determine: PostgreSQL connection details, database name, initial setup approach

**Integration Points:**
- JWT token must include `tenant_id` claim (to be implemented in Authentication spec)
- Schema creation triggered during DJ registration flow (to be coordinated with Registration spec)
- Super Admin lazy loading requires API endpoint for fetching clients per DJ (to be implemented in Super Admin spec)

**Existing System Constraints:**
- Backend is being built from scratch - no existing patterns to follow
- Frontend exists but is Angular-only with mocked data
- Must ensure API contracts align with frontend expectations where applicable
- Existing Landing page has no working buttons but , in the future, will provide features like authentication, signup, and dj dashboard.
- The other "login and client details" landing page that will have a separate domain does not exist yet.

