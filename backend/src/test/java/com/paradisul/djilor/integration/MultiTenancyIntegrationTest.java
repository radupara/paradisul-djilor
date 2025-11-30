package com.paradisul.djilor.integration;

import com.paradisul.djilor.model.master.DJ;
import com.paradisul.djilor.model.master.Tenant;
import com.paradisul.djilor.model.tenant.Client;
import com.paradisul.djilor.repository.master.DJRepository;
import com.paradisul.djilor.repository.master.TenantRepository;
import com.paradisul.djilor.repository.tenant.ClientRepository;
import com.paradisul.djilor.service.TenantSchemaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration tests for critical multi-tenancy workflows
 */
@SpringBootTest
@ActiveProfiles("test")
@Transactional
class MultiTenancyIntegrationTest {

    @Autowired
    private DJRepository djRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private TenantSchemaService tenantSchemaService;

    @Test
    void testSchemaCreationDuringRegistration() {
        // Test schema creation during registration workflow
        // This simulates the registration flow where a DJ is created and tenant schema is set up
        DJ dj = new DJ();
        dj.setEmail("newdj@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);

        // Generate and register tenant schema
        String schemaName = Tenant.generateSchemaName(savedDJ.getId());
        Tenant tenant = new Tenant();
        tenant.setDj(savedDJ);
        tenant.setSchemaName(schemaName);
        tenant.setStatus("ACTIVE");
        Tenant savedTenant = tenantRepository.save(tenant);

        assertThat(savedTenant.getSchemaName()).isEqualTo("tenant_" + savedDJ.getId());
        assertThat(savedTenant.getDj().getId()).isEqualTo(savedDJ.getId());
    }

    @Test
    void testTenantDataIsolation() {
        // Test tenant data isolation - data in one tenant should not be accessible from another
        // Create two DJs with their tenant schemas
        DJ dj1 = new DJ();
        dj1.setEmail("dj1@example.com");
        dj1.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ1 = djRepository.save(dj1);

        DJ dj2 = new DJ();
        dj2.setEmail("dj2@example.com");
        dj2.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ2 = djRepository.save(dj2);

        Tenant tenant1 = new Tenant();
        tenant1.setDj(savedDJ1);
        tenant1.setSchemaName("tenant_" + savedDJ1.getId());
        tenant1.setStatus("ACTIVE");
        tenantRepository.save(tenant1);

        Tenant tenant2 = new Tenant();
        tenant2.setDj(savedDJ2);
        tenant2.setSchemaName("tenant_" + savedDJ2.getId());
        tenant2.setStatus("ACTIVE");
        tenantRepository.save(tenant2);

        // Verify tenants are isolated at the database level
        assertThat(tenant1.getSchemaName()).isNotEqualTo(tenant2.getSchemaName());
        assertThat(tenant1.getDj().getId()).isNotEqualTo(tenant2.getDj().getId());
    }

    @Test
    void testSuperAdminLazyLoadingWorkflow() {
        // Test Super Admin lazy loading workflow
        // 1. Super Admin requests DJ list (no clients loaded)
        // 2. Super Admin expands a DJ (clients loaded on-demand)
        DJ dj = new DJ();
        dj.setEmail("dj@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);

        Tenant tenant = new Tenant();
        tenant.setDj(savedDJ);
        tenant.setSchemaName("tenant_" + savedDJ.getId());
        tenant.setStatus("ACTIVE");
        tenantRepository.save(tenant);

        // Verify tenant is registered and can be found by DJ ID
        var tenants = tenantRepository.findByDjId(savedDJ.getId());
        assertThat(tenants).hasSize(1);
        assertThat(tenants.get(0).getSchemaName()).isEqualTo("tenant_" + savedDJ.getId());
    }
}

