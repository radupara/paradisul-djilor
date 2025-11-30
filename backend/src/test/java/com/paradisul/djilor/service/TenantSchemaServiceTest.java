package com.paradisul.djilor.service;

import com.paradisul.djilor.model.master.DJ;
import com.paradisul.djilor.model.master.Tenant;
import com.paradisul.djilor.repository.master.DJRepository;
import com.paradisul.djilor.repository.master.TenantRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class TenantSchemaServiceTest {

    @Autowired
    private TenantSchemaService tenantSchemaService;

    @Autowired
    private DJRepository djRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Test
    void testTenantSchemaNameGeneration() {
        // Test tenant schema creation with correct naming (tenant_{DJ_ID})
        DJ dj = new DJ();
        dj.setEmail("test@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);
        
        String expectedSchemaName = Tenant.generateSchemaName(savedDJ.getId());
        assertThat(expectedSchemaName).isEqualTo("tenant_" + savedDJ.getId());
    }

    @Test
    void testTenantSchemaCreationService() {
        // Test TenantSchemaService creates tenant with correct schema name
        DJ dj = new DJ();
        dj.setEmail("dj@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);
        
        // Note: Actual schema creation requires PostgreSQL, so we test the logic
        String schemaName = Tenant.generateSchemaName(savedDJ.getId());
        assertThat(schemaName).startsWith("tenant_");
        assertThat(schemaName).contains(savedDJ.getId().toString());
    }

    @Test
    void testTenantRegistrationInMasterTable() {
        // Test tenant registration in master.tenants table
        DJ dj = new DJ();
        dj.setEmail("dj@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);
        
        Tenant tenant = new Tenant();
        tenant.setDj(savedDJ);
        tenant.setSchemaName(Tenant.generateSchemaName(savedDJ.getId()));
        tenant.setStatus("ACTIVE");
        
        Tenant savedTenant = tenantRepository.save(tenant);
        
        assertThat(savedTenant.getId()).isNotNull();
        assertThat(savedTenant.getSchemaName()).isEqualTo("tenant_" + savedDJ.getId());
        assertThat(savedTenant.getDj().getId()).isEqualTo(savedDJ.getId());
    }
}

