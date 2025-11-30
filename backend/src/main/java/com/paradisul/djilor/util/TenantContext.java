package com.paradisul.djilor.util;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Map;

/**
 * Thread-safe utility class for managing tenant context
 */
public class TenantContext {
    
    private static final ThreadLocal<String> currentSchema = new ThreadLocal<>();
    private static final ThreadLocal<Long> currentTenantId = new ThreadLocal<>();
    
    /**
     * Get current tenant_id from SecurityContext
     * @return tenant_id or null if not found
     */
    public static Long getCurrentTenantId() {
        // First check ThreadLocal
        Long tenantId = currentTenantId.get();
        if (tenantId != null) {
            return tenantId;
        }
        
        // Try to get from SecurityContext
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            if (authentication.getDetails() instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> details = (Map<String, Object>) authentication.getDetails();
                Object tenantIdObj = details.get("tenant_id");
                if (tenantIdObj instanceof Number) {
                    return ((Number) tenantIdObj).longValue();
                }
            }
        }
        
        return null;
    }
    
    /**
     * Get current schema name
     * @return schema name (e.g., "tenant_123" or "master")
     */
    public static String getCurrentSchema() {
        String schema = currentSchema.get();
        if (schema != null) {
            return schema;
        }
        
        Long tenantId = getCurrentTenantId();
        if (tenantId != null) {
            return "tenant_" + tenantId;
        }
        
        return "master";
    }
    
    /**
     * Set current schema (used for Super Admin cross-tenant access)
     * @param schemaName the schema name to set
     */
    public static void setCurrentSchema(String schemaName) {
        currentSchema.set(schemaName);
    }
    
    /**
     * Set current tenant ID (used for Super Admin cross-tenant access)
     * @param tenantId the tenant ID to set
     */
    public static void setCurrentTenantId(Long tenantId) {
        currentTenantId.set(tenantId);
    }
    
    /**
     * Check if current user is Super Admin
     * @return true if user has ROLE_SUPER_ADMIN
     */
    public static boolean isSuperAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(authority -> authority.equals("ROLE_SUPER_ADMIN"));
        }
        return false;
    }
    
    /**
     * Clear thread-local context (should be called after request completion)
     */
    public static void clear() {
        currentSchema.remove();
        currentTenantId.remove();
    }
}

