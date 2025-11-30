package com.paradisul.djilor.config;

import org.hibernate.engine.jdbc.connections.spi.AbstractDataSourceBasedMultiTenantConnectionProviderImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

@Component
public class MultiTenantConnectionProvider extends AbstractDataSourceBasedMultiTenantConnectionProviderImpl {
    
    private static final Logger logger = LoggerFactory.getLogger(MultiTenantConnectionProvider.class);
    
    private final DataSource dataSource;
    
    @Autowired
    public MultiTenantConnectionProvider(DataSource dataSource) {
        this.dataSource = dataSource;
        logger.info("MultiTenantConnectionProvider initialized with DataSource");
    }
    
    @Override
    protected DataSource selectAnyDataSource() {
        return dataSource;
    }
    
    @Override
    protected DataSource selectDataSource(String tenantIdentifier) {
        return selectAnyDataSource();
    }
    
    @Override
    public Connection getConnection(String tenantIdentifier) throws SQLException {
        Connection connection = dataSource.getConnection();
        
        // Set the search path to the tenant schema
        if (tenantIdentifier != null && !tenantIdentifier.equals("master")) {
            try (var statement = connection.createStatement()) {
                statement.execute("SET search_path TO " + tenantIdentifier);
                logger.debug("Set search_path to: {}", tenantIdentifier);
            }
        } else {
            try (var statement = connection.createStatement()) {
                statement.execute("SET search_path TO master");
                logger.debug("Set search_path to: master");
            }
        }
        
        return connection;
    }
}

