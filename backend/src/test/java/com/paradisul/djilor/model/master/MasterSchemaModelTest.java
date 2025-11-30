package com.paradisul.djilor.model.master;

import com.paradisul.djilor.repository.master.DJRepository;
import com.paradisul.djilor.repository.master.TenantRepository;
import com.paradisul.djilor.repository.master.PaymentRepository;
import com.paradisul.djilor.repository.master.SuperAdminRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class MasterSchemaModelTest {

    @Autowired
    private DJRepository djRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private SuperAdminRepository superAdminRepository;

    @Test
    void testDJModelValidationAndTenantRelationship() {
        // Test DJ model validation and tenant relationship
        DJ dj = new DJ();
        dj.setEmail("test@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        
        DJ savedDJ = djRepository.save(dj);
        
        assertThat(savedDJ.getId()).isNotNull();
        assertThat(savedDJ.getEmail()).isEqualTo("test@example.com");
        assertThat(savedDJ.getTenants()).isNotNull();
        assertThat(savedDJ.getCreatedAt()).isNotNull();
        assertThat(savedDJ.getUpdatedAt()).isNotNull();
    }

    @Test
    void testTenantModelSchemaNameGeneration() {
        // Test Tenant model schema name generation (tenant_{DJ_ID})
        DJ dj = new DJ();
        dj.setEmail("dj@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);
        
        String schemaName = Tenant.generateSchemaName(savedDJ.getId());
        assertThat(schemaName).isEqualTo("tenant_" + savedDJ.getId());
        
        Tenant tenant = new Tenant();
        tenant.setDj(savedDJ);
        tenant.setSchemaName(schemaName);
        tenant.setStatus("ACTIVE");
        
        Tenant savedTenant = tenantRepository.save(tenant);
        assertThat(savedTenant.getSchemaName()).isEqualTo("tenant_" + savedDJ.getId());
    }

    @Test
    void testPaymentModelAssociations() {
        // Test Payment model associations
        DJ dj = new DJ();
        dj.setEmail("dj@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);
        
        Payment payment = new Payment();
        payment.setDj(savedDJ);
        payment.setClientId("client_123");
        payment.setAmount(new BigDecimal("100.00"));
        payment.setStatus("PENDING");
        
        Payment savedPayment = paymentRepository.save(payment);
        
        assertThat(savedPayment.getId()).isNotNull();
        assertThat(savedPayment.getDj().getId()).isEqualTo(savedDJ.getId());
        assertThat(savedPayment.getClientId()).isEqualTo("client_123");
        assertThat(savedPayment.getAmount()).isEqualByComparingTo(new BigDecimal("100.00"));
    }

    @Test
    void testSuperAdminModelBasicFunctionality() {
        // Test SuperAdmin model basic functionality
        SuperAdmin superAdmin = new SuperAdmin();
        superAdmin.setEmail("admin@example.com");
        superAdmin.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        
        SuperAdmin savedSuperAdmin = superAdminRepository.save(superAdmin);
        
        assertThat(savedSuperAdmin.getId()).isNotNull();
        assertThat(savedSuperAdmin.getEmail()).isEqualTo("admin@example.com");
        assertThat(savedSuperAdmin.getCreatedAt()).isNotNull();
        assertThat(savedSuperAdmin.getUpdatedAt()).isNotNull();
    }

    @Test
    void testDJRepositoryFindByEmail() {
        // Test DJRepository findByEmail method
        DJ dj = new DJ();
        dj.setEmail("unique@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        djRepository.save(dj);
        
        Optional<DJ> found = djRepository.findByEmail("unique@example.com");
        assertThat(found).isPresent();
        assertThat(found.get().getEmail()).isEqualTo("unique@example.com");
    }

    @Test
    void testTenantRepositoryFindBySchemaName() {
        // Test TenantRepository findBySchemaName method
        DJ dj = new DJ();
        dj.setEmail("dj@example.com");
        dj.setPasswordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
        DJ savedDJ = djRepository.save(dj);
        
        Tenant tenant = new Tenant();
        tenant.setDj(savedDJ);
        tenant.setSchemaName("tenant_999");
        tenant.setStatus("ACTIVE");
        tenantRepository.save(tenant);
        
        Optional<Tenant> found = tenantRepository.findBySchemaName("tenant_999");
        assertThat(found).isPresent();
        assertThat(found.get().getSchemaName()).isEqualTo("tenant_999");
    }
}

