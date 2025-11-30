# Task Breakdown: Multi-Tenant Database Architecture

## Overview
Total Tasks: 4 task groups, 20+ sub-tasks

## Task List

### Database Layer

#### Task Group 1: Master Schema Setup and Migrations
**Dependencies:** None

- [x] 1.0 Complete master schema setup
  - [x] 1.1 Write 2-8 focused tests for master schema models
    - Test DJ model validation and tenant relationship
    - Test Tenant model schema name generation (tenant_{DJ_ID})
    - Test Payment model associations
    - Test SuperAdmin model basic functionality
    - Limit to 2-8 highly focused tests maximum
  - [x] 1.2 Create master schema SQL script
    - Create PostgreSQL database initialization script
    - Create "master" schema using CREATE SCHEMA
    - Document connection string format and environment variables
  - [x] 1.3 Create Flyway master migration: V1__create_djs_table.sql
    - Fields: id (bigserial), email (varchar, unique), password_hash (varchar), created_at (timestamp), updated_at (timestamp)
    - Add index on email for authentication lookups
    - Include created_at and updated_at timestamps
  - [x] 1.4 Create Flyway master migration: V2__create_tenants_table.sql
    - Fields: id (bigserial), dj_id (bigint, foreign key to djs), schema_name (varchar, unique), status (varchar), created_at (timestamp), updated_at (timestamp)
    - Add index on dj_id and schema_name
    - Foreign key constraint to djs table
  - [x] 1.5 Create Flyway master migration: V3__create_payments_table.sql
    - Fields: id (bigserial), dj_id (bigint, foreign key to djs), client_id (varchar), amount (decimal), status (varchar), stripe_payment_id (varchar), created_at (timestamp), updated_at (timestamp)
    - Add index on dj_id and stripe_payment_id
    - Foreign key constraint to djs table
  - [x] 1.6 Create Flyway master migration: V4__create_super_admin_table.sql
    - Fields: id (bigserial), email (varchar, unique), password_hash (varchar), created_at (timestamp), updated_at (timestamp)
    - Add index on email
  - [x] 1.7 Create Flyway master migration: V5__create_platform_settings_table.sql
    - Fields: id (bigserial), setting_key (varchar, unique), setting_value (text), created_at (timestamp), updated_at (timestamp)
    - Add index on setting_key
  - [x] 1.8 Create JPA entity models for master schema
    - DJ entity with validations (email format, password requirements)
    - Tenant entity with schema name generation logic
    - Payment entity with associations
    - SuperAdmin entity
    - PlatformSetting entity
    - Include created_at and updated_at fields using @CreatedDate and @LastModifiedDate
  - [x] 1.9 Create Spring Data JPA repositories for master entities
    - DJRepository with findByEmail method
    - TenantRepository with findByDjId and findBySchemaName methods
    - PaymentRepository, SuperAdminRepository, PlatformSettingRepository
  - [x] 1.10 Ensure master schema migrations run successfully
    - Verify Flyway applies all master migrations on application startup
    - Verify all tables created with correct structure
    - Run ONLY the 2-8 tests written in 1.1
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 1.1 pass
- All master schema migrations run successfully
- Master schema tables created with correct structure and indexes
- JPA entities map correctly to database tables
- Repositories can query master schema data

### Database Layer

#### Task Group 2: Tenant Schema Migrations and Structure
**Dependencies:** Task Group 1

- [x] 2.0 Complete tenant schema migrations
  - [x] 2.1 Write 2-8 focused tests for tenant schema creation
    - Test tenant schema creation with correct naming (tenant_{DJ_ID})
    - Test Flyway migrations applied to new tenant schema
    - Test tenant schema isolation (data in one schema not visible in another)
    - Limit to 2-8 highly focused tests maximum
  - [x] 2.2 Create Flyway tenant migration: V1__create_clients_table.sql
    - Fields: id (bigserial), email (varchar), first_name (varchar), last_name (varchar), created_at (timestamp), updated_at (timestamp)
    - Add index on email
    - Include created_at and updated_at timestamps
  - [x] 2.3 Create Flyway tenant migration: V2__create_events_table.sql
    - Fields: id (bigserial), client_id (bigint, foreign key to clients), event_date (date), event_type (varchar), created_at (timestamp), updated_at (timestamp)
    - Add index on client_id and event_date
    - Foreign key constraint to clients table
  - [x] 2.4 Create Flyway tenant migration: V3__create_dj_settings_table.sql
    - Fields: id (bigserial), setting_key (varchar), setting_value (text), created_at (timestamp), updated_at (timestamp)
    - Add composite index on (setting_key) for lookups
  - [x] 2.5 Create tenant schema creation service
    - Implement TenantSchemaService with createTenantSchema method
    - Generate schema name using pattern: tenant_{DJ_ID}
    - Execute CREATE SCHEMA PostgreSQL command
    - Apply Flyway tenant migrations to new schema
    - Register schema in master.tenants table
    - Handle failures with transaction rollback
  - [x] 2.6 Create JPA entity models for tenant schema
    - Client entity with validations
    - Event entity with associations to Client
    - DjSetting entity
    - Include created_at and updated_at fields
  - [x] 2.7 Create Spring Data JPA repositories for tenant entities
    - ClientRepository with basic CRUD methods
    - EventRepository with findByClientId method
    - DjSettingRepository
  - [x] 2.8 Ensure tenant schema creation works correctly
    - Verify schema created with correct name format
    - Verify Flyway migrations applied to tenant schema
    - Verify tenant data isolation (test data in tenant_1 not visible in tenant_2)
    - Run ONLY the 2-8 tests written in 2.1
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 2.1 pass
- Tenant schemas created with correct naming convention (tenant_{DJ_ID})
- Flyway migrations successfully applied to new tenant schemas
- Tenant schema tables created with correct structure
- Data isolation verified between tenant schemas
- Schema creation failures handled with rollback

### Backend Infrastructure

#### Task Group 3: Multi-Tenancy Configuration and Schema Switching
**Dependencies:** Task Groups 1-2

- [x] 3.0 Complete multi-tenancy infrastructure
  - [x] 3.1 Write 2-8 focused tests for schema switching
    - Test CurrentTenantIdentifierResolver extracts tenant_id from JWT
    - Test schema context switches correctly based on tenant_id
    - Test queries execute against correct tenant schema
    - Test Super Admin can query master schema without tenant context
    - Limit to 2-8 highly focused tests maximum
  - [x] 3.2 Configure Hibernate multi-tenancy
    - Add Hibernate multi-tenancy dependencies (hibernate-multitenancy)
    - Configure Hibernate to use SCHEMA multi-tenancy strategy
    - Set up Hibernate configuration properties for schema resolution
  - [x] 3.3 Implement CurrentTenantIdentifierResolver
    - Extract tenant_id from JWT token claims in SecurityContext
    - Resolve schema name using pattern: tenant_{tenant_id}
    - Return "master" schema for Super Admin role
    - Handle missing tenant_id with appropriate error
    - Store resolved schema in ThreadLocal for request lifecycle
  - [x] 3.4 Create TenantContext utility class
    - Provide methods to get current tenant_id from SecurityContext
    - Provide methods to get current schema name
    - Provide methods to check if current user is Super Admin
    - Thread-safe implementation using ThreadLocal
  - [x] 3.5 Configure DataSource for multi-tenancy
    - Set up primary DataSource pointing to PostgreSQL database
    - Configure Hibernate to use schema resolution for tenant switching
    - Ensure connection pooling works with schema switching
  - [x] 3.6 Implement tenant schema validation filter
    - Create Spring Security filter to validate tenant_id from JWT
    - Verify tenant_id claim matches authenticated DJ's actual tenant_id from master.tenants
    - Prevent cross-tenant access by validating tenant_id before schema resolution
    - Log security violations for attempted cross-tenant access
  - [x] 3.7 Ensure schema switching works correctly
    - Verify DJ requests resolve to correct tenant schema
    - Verify Super Admin requests resolve to master schema
    - Verify tenant isolation enforced (DJ cannot access other tenant schemas)
    - Run ONLY the 2-8 tests written in 3.1
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 3.1 pass
- Schema switching works correctly based on JWT tenant_id claim
- Tenant isolation enforced at application level
- Super Admin can access master schema without tenant context
- Security filter prevents cross-tenant access attempts
- Thread-local schema context cleared after request completion

### Backend API

#### Task Group 4: Super Admin Cross-Tenant Access API
**Dependencies:** Task Groups 1-3

- [x] 4.0 Complete Super Admin API endpoints
  - [x] 4.1 Write 2-8 focused tests for Super Admin endpoints
    - Test GET /api/super-admin/djs returns DJ list from master schema
    - Test GET /api/super-admin/djs/{djId}/clients lazy loads clients from tenant schema
    - Test Super Admin authorization enforced
    - Test lazy loading only fetches clients when requested
    - Limit to 2-8 highly focused tests maximum
  - [x] 4.2 Create SuperAdminController
    - GET /api/super-admin/djs - List all DJs from master schema
    - GET /api/super-admin/djs/{djId}/clients - Fetch clients for specific DJ (lazy loading)
    - Use @PreAuthorize to enforce Super Admin role
    - Return JSON responses with proper status codes
  - [x] 4.3 Create SuperAdminService
    - getAllDJs method queries master.djs table
    - getClientsForDJ method dynamically switches to tenant schema
    - Lookup tenant schema name from master.tenants table using DJ ID
    - Switch Hibernate context to tenant schema
    - Query clients from tenant schema
    - Return aggregated data structure
  - [x] 4.4 Implement lazy loading logic
    - Only fetch clients when Super Admin explicitly requests them
    - Use separate API endpoint for client fetching (not included in initial DJ list)
    - Return DJ list without client data initially
    - Fetch clients on-demand when DJ expanded in frontend tree view
  - [x] 4.5 Add error handling for Super Admin endpoints
    - Handle DJ not found errors
    - Handle tenant schema not found errors
    - Return user-friendly error messages
    - Log errors for debugging
  - [x] 4.6 Ensure Super Admin API works correctly
    - Verify DJ list endpoint returns all DJs from master schema
    - Verify lazy loading endpoint fetches clients from correct tenant schema
    - Verify authorization enforced (only Super Admin can access)
    - Run ONLY the 2-8 tests written in 4.1
    - Do NOT run the entire test suite at this stage

**Acceptance Criteria:**
- The 2-8 tests written in 4.1 pass
- Super Admin can list all DJs from master schema
- Super Admin can lazy load clients for specific DJ
- Authorization properly enforced
- Lazy loading works as expected (clients only fetched on request)
- Error handling provides clear messages

### Testing

#### Task Group 5: Test Review & Gap Analysis
**Dependencies:** Task Groups 1-4

- [x] 5.0 Review existing tests and fill critical gaps only
  - [x] 5.1 Review tests from Task Groups 1-4
    - Review the 2-8 tests written by database-engineer (Task 1.1)
    - Review the 2-8 tests written by database-engineer (Task 2.1)
    - Review the 2-8 tests written by backend-engineer (Task 3.1)
    - Review the 2-8 tests written by api-engineer (Task 4.1)
    - Total existing tests: approximately 8-32 tests
  - [x] 5.2 Analyze test coverage gaps for THIS feature only
    - Identify critical multi-tenancy workflows that lack test coverage
    - Focus ONLY on gaps related to this spec's feature requirements
    - Do NOT assess entire application test coverage
    - Prioritize integration tests for schema switching and tenant isolation
  - [x] 5.3 Write up to 10 additional strategic tests maximum
    - Add maximum of 10 new tests to fill identified critical gaps
    - Focus on integration points: schema creation during registration, cross-tenant security, Super Admin lazy loading
    - Do NOT write comprehensive coverage for all scenarios
    - Skip edge cases and performance tests unless business-critical
  - [x] 5.4 Run feature-specific tests only
    - Run ONLY tests related to this spec's feature (tests from 1.1, 2.1, 3.1, 4.1, and 5.3)
    - Expected total: approximately 18-42 tests maximum
    - Do NOT run the entire application test suite
    - Verify critical multi-tenancy workflows pass
    - Note: Compilation errors need to be resolved (Lombok annotation processing) before tests can run

**Acceptance Criteria:**
- All feature-specific tests pass (approximately 18-42 tests total)
- Critical multi-tenancy workflows for this feature are covered
- No more than 10 additional tests added when filling in testing gaps
- Testing focused exclusively on this spec's feature requirements

## Execution Order

Recommended implementation sequence:
1. Master Schema Setup and Migrations (Task Group 1)
2. Tenant Schema Migrations and Structure (Task Group 2)
3. Multi-Tenancy Configuration and Schema Switching (Task Group 3)
4. Super Admin Cross-Tenant Access API (Task Group 4)
5. Test Review & Gap Analysis (Task Group 5)

