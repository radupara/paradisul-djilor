# Specification: Multi-Tenant Database Architecture

## Goal

Implement PostgreSQL database with schema-based multi-tenancy where each DJ gets an isolated schema (tenant_{DJ_ID}) to guarantee complete data privacy and enable Super Admin cross-tenant access with lazy loading.

## User Stories

- As a DJ, I want my data stored in an isolated schema so that no other DJ can access my clients or events
- As a Super Admin, I want to view all DJs and their clients across tenants so that I can monitor platform usage and manage the business
- As the system, I want to automatically create a tenant schema when a DJ registers so that data isolation is established immediately

## Specific Requirements

**Master Schema Setup**
- Create "master" schema in PostgreSQL to store platform-wide data
- Include `djs` table for DJ accounts and authentication data
- Include `tenants` table mapping DJ IDs to their schema names (tenant_{DJ_ID})
- Include `payments` table for automatic payment processing when DJs add clients
- Include `super_admin` table for Super Admin account(s)
- Include `platform_settings` table for platform-wide configuration
- All tables must include created_at and updated_at timestamps for auditing

**Tenant Schema Creation**
- Create tenant schema immediately upon DJ registration completion (before registration response)
- Use naming convention: `tenant_{DJ_ID}` where DJ_ID is the database ID from master.djs table
- Create schema using PostgreSQL CREATE SCHEMA command
- Register schema mapping in master.tenants table with DJ ID, schema name, created date, and status
- Handle schema creation failures gracefully with rollback of DJ account creation

**Flyway Migration System**
- Use Flyway for database migration management with version-controlled SQL files
- Create base migration files in `src/main/resources/db/migration/master/` for master schema tables
- Create base migration files in `src/main/resources/db/migration/tenant/` for tenant schema structure
- Apply master migrations once during application startup
- Apply tenant migrations to each new tenant schema when created
- Follow Flyway naming convention: V{version}__{description}.sql (e.g., V1__create_djs_table.sql)

**Schema Switching Implementation**
- Implement Hibernate's `CurrentTenantIdentifierResolver` to resolve tenant schema per request
- Extract tenant_id from JWT token claims (stored in SecurityContext after authentication)
- Set Hibernate schema context dynamically based on authenticated DJ's tenant_id
- Use Spring's `AbstractRoutingDataSource` or Hibernate multi-tenancy configuration
- Ensure schema context is thread-local and cleared after request completion

**Tenant Schema Structure**
- Create `clients` table for wedding couples with tenant isolation
- Create `events` table for event details linked to clients
- Prepare structure for client data tables (bride, groom, godparents, invitations, songs, wedding_day) - exact structure defined in future specs
- Include DJ-specific settings tables in tenant schema
- All tenant tables must include created_at and updated_at timestamps

**Application-Level Security**
- Implement Spring Security filter to validate tenant_id from JWT matches authenticated user
- Prevent DJ from accessing other tenant schemas even if tenant_id is manipulated in requests
- Add custom filter that validates tenant_id claim matches the authenticated DJ's actual tenant_id from master.tenants table
- Enforce tenant isolation at service layer by always using resolved tenant schema
- Log security violations for attempted cross-tenant access

**Super Admin Cross-Tenant Access**
- Query master schema for DJ list without tenant context
- Implement lazy loading: only fetch clients when Super Admin expands a DJ in tree view
- Create API endpoint `/api/super-admin/djs/{djId}/clients` that dynamically switches to tenant schema
- Switch to tenant schema using DJ ID lookup from master.tenants table
- Return aggregated tree structure with DJs and their clients on-demand

**Database Setup Scripts**
- Provide SQL script to create PostgreSQL database and master schema
- Include script to set up initial Flyway schema history tables
- Document connection string format and environment variable configuration
- Support both manual database setup and automatic setup via Spring Boot application properties

**JWT Token Integration**
- Ensure JWT token includes `tenant_id` claim (to be implemented in Authentication spec)
- Validate tenant_id claim exists and matches authenticated user during schema resolution
- Handle missing or invalid tenant_id claims with appropriate error responses

**Error Handling**
- Handle schema creation failures during registration with transaction rollback
- Return user-friendly error messages for tenant resolution failures
- Log all schema operations for debugging and audit purposes
- Implement retry logic for transient database connection issues during schema creation

## Visual Design

No visual assets provided.

## Existing Code to Leverage

No existing backend code to reuse - building from scratch.

## Out of Scope

- Database-level security (PostgreSQL Row-Level Security) - application-level isolation sufficient
- Frontend implementation for database management - separate spec
- Authentication system implementation - separate spec (but must include tenant_id in JWT)
- Payment processing logic - separate spec (but payment table structure included)
- Tenant schema table structures for clients/events - defined in future specs
- Database backup and recovery strategies - infrastructure concern
- Performance optimization with Redis caching - future consideration
- Database replication or clustering - infrastructure concern
- Migration rollback UI or tools - manual Flyway commands sufficient
- Database monitoring dashboards - optional future feature

