package com.paradisul.djilor.config;

import com.paradisul.djilor.util.TenantContext;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class SchemaSwitchingTest {

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
        TenantContext.clear();
    }

    @Test
    void testCurrentTenantIdentifierResolverExtractsTenantIdFromJWT() {
        // Test CurrentTenantIdentifierResolver extracts tenant_id from JWT
        Map<String, Object> details = new HashMap<>();
        details.put("tenant_id", 123L);
        
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                "user@example.com",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_DJ"))
        );
        ((UsernamePasswordAuthenticationToken) authentication).setDetails(details);
        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        CurrentTenantIdentifierResolverImpl resolver = new CurrentTenantIdentifierResolverImpl();
        String schema = resolver.resolveCurrentTenantIdentifier();
        
        assertThat(schema).isEqualTo("tenant_123");
    }

    @Test
    void testSchemaContextSwitchesCorrectlyBasedOnTenantId() {
        // Test schema context switches correctly based on tenant_id
        TenantContext.setCurrentTenantId(456L);
        String schema = TenantContext.getCurrentSchema();
        
        assertThat(schema).isEqualTo("tenant_456");
    }

    @Test
    void testSuperAdminCanQueryMasterSchemaWithoutTenantContext() {
        // Test Super Admin can query master schema without tenant context
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                "admin@example.com",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        CurrentTenantIdentifierResolverImpl resolver = new CurrentTenantIdentifierResolverImpl();
        String schema = resolver.resolveCurrentTenantIdentifier();
        
        assertThat(schema).isEqualTo("master");
        assertThat(TenantContext.isSuperAdmin()).isTrue();
    }

    @Test
    void testTenantContextUtilityMethods() {
        // Test TenantContext utility class methods
        TenantContext.setCurrentTenantId(789L);
        TenantContext.setCurrentSchema("tenant_789");
        
        assertThat(TenantContext.getCurrentTenantId()).isEqualTo(789L);
        assertThat(TenantContext.getCurrentSchema()).isEqualTo("tenant_789");
        
        TenantContext.clear();
        assertThat(TenantContext.getCurrentTenantId()).isNull();
    }
}

