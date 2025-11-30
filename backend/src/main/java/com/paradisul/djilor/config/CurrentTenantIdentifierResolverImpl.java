package com.paradisul.djilor.config;

import com.paradisul.djilor.util.TenantContext;
import org.hibernate.context.spi.CurrentTenantIdentifierResolver;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class CurrentTenantIdentifierResolverImpl implements CurrentTenantIdentifierResolver {
    
    private static final Logger logger = LoggerFactory.getLogger(CurrentTenantIdentifierResolverImpl.class);
    private static final String DEFAULT_TENANT = "master";
    
    @Override
    public String resolveCurrentTenantIdentifier() {
        // First check ThreadLocal (for Super Admin cross-tenant access)
        String schemaFromContext = TenantContext.getCurrentSchema();
        if (schemaFromContext != null && !schemaFromContext.equals("master")) {
            logger.debug("Resolved schema from TenantContext: {}", schemaFromContext);
            return schemaFromContext;
        }
        
        // Try to get from SecurityContext (JWT token)
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            // Check if user is Super Admin
            if (authentication.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"))) {
                logger.debug("User is Super Admin, using master schema");
                return DEFAULT_TENANT;
            }
            
            // Extract tenant_id from JWT claims (stored in authentication details)
            if (authentication.getDetails() instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> details = (Map<String, Object>) authentication.getDetails();
                Object tenantId = details.get("tenant_id");
                
                if (tenantId != null) {
                    String schemaName = "tenant_" + tenantId;
                    logger.debug("Resolved schema from JWT tenant_id: {}", schemaName);
                    return schemaName;
                }
            }
        }
        
        // Default to master schema
        logger.debug("No tenant identifier found, defaulting to master schema");
        return DEFAULT_TENANT;
    }
    
    @Override
    public boolean validateExistingCurrentSessions() {
        return true;
    }
}

