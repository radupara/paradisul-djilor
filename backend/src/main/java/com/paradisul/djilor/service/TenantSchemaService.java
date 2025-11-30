package com.paradisul.djilor.service;

import com.paradisul.djilor.model.master.DJ;
import com.paradisul.djilor.model.master.Tenant;
import com.paradisul.djilor.repository.master.DJRepository;
import com.paradisul.djilor.repository.master.TenantRepository;
import org.flywaydb.core.Flyway;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;

@Service
public class TenantSchemaService {
    
    private static final Logger logger = LoggerFactory.getLogger(TenantSchemaService.class);
    
    @Autowired
    private DJRepository djRepository;
    
    @Autowired
    private TenantRepository tenantRepository;
    
    @Autowired
    @Qualifier("dataSource")
    private DataSource dataSource;
    
    /**
     * Create tenant schema for a DJ
     * Generates schema name using pattern: tenant_{DJ_ID}
     * Applies Flyway tenant migrations to the new schema
     * Registers schema in master.tenants table
     * 
     * @param djId The DJ ID for which to create the tenant schema
     * @return The created Tenant entity
     * @throws RuntimeException if schema creation fails
     */
    @Transactional(rollbackFor = Exception.class)
    public Tenant createTenantSchema(Long djId) {
        logger.info("Creating tenant schema for DJ ID: {}", djId);
        
        // Find DJ
        DJ dj = djRepository.findById(djId)
                .orElseThrow(() -> new RuntimeException("DJ not found with ID: " + djId));
        
        // Generate schema name
        String schemaName = Tenant.generateSchemaName(djId);
        logger.info("Generated schema name: {}", schemaName);
        
        try {
            // Create schema using PostgreSQL CREATE SCHEMA command
            JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
            jdbcTemplate.execute("CREATE SCHEMA IF NOT EXISTS " + schemaName);
            logger.info("Schema {} created successfully", schemaName);
            
            // Apply Flyway tenant migrations to the new schema
            Flyway flyway = Flyway.configure()
                    .dataSource(dataSource)
                    .locations("classpath:db/migration/tenant")
                    .schemas(schemaName)
                    .defaultSchema(schemaName)
                    .load();
            
            flyway.migrate();
            logger.info("Flyway migrations applied to schema {}", schemaName);
            
            // Register schema in master.tenants table
            Tenant tenant = new Tenant();
            tenant.setDj(dj);
            tenant.setSchemaName(schemaName);
            tenant.setStatus("ACTIVE");
            
            Tenant savedTenant = tenantRepository.save(tenant);
            logger.info("Tenant registered in master.tenants table with ID: {}", savedTenant.getId());
            
            return savedTenant;
            
        } catch (Exception e) {
            logger.error("Failed to create tenant schema for DJ ID: {}", djId, e);
            // Transaction will rollback automatically
            throw new RuntimeException("Failed to create tenant schema: " + e.getMessage(), e);
        }
    }
}

