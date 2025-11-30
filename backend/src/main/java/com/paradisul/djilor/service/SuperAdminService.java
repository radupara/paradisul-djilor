package com.paradisul.djilor.service;

import com.paradisul.djilor.dto.ClientDTO;
import com.paradisul.djilor.dto.SuperAdminDTO;
import com.paradisul.djilor.model.master.DJ;
import com.paradisul.djilor.model.master.Tenant;
import com.paradisul.djilor.model.tenant.Client;
import com.paradisul.djilor.repository.master.DJRepository;
import com.paradisul.djilor.repository.master.TenantRepository;
import com.paradisul.djilor.repository.tenant.ClientRepository;
import com.paradisul.djilor.util.TenantContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SuperAdminService {
    
    private static final Logger logger = LoggerFactory.getLogger(SuperAdminService.class);
    
    @Autowired
    private DJRepository djRepository;
    
    @Autowired
    private TenantRepository tenantRepository;
    
    @Autowired
    private ClientRepository clientRepository;
    
    /**
     * Get all DJs from master schema
     * @return List of DJs without client data (lazy loading)
     */
    @Transactional(readOnly = true)
    public List<SuperAdminDTO> getAllDJs() {
        logger.info("Fetching all DJs from master schema");
        List<DJ> djs = djRepository.findAll();
        
        return djs.stream()
                .map(dj -> {
                    SuperAdminDTO dto = new SuperAdminDTO();
                    dto.setId(dj.getId());
                    dto.setEmail(dj.getEmail());
                    dto.setCreatedAt(dj.getCreatedAt());
                    dto.setClients(null); // Clients not loaded - lazy loading
                    return dto;
                })
                .collect(Collectors.toList());
    }
    
    /**
     * Get clients for a specific DJ by dynamically switching to tenant schema
     * This implements lazy loading - only fetches clients when explicitly requested
     * 
     * @param djId The DJ ID
     * @return List of clients from the DJ's tenant schema
     */
    @Transactional(readOnly = true)
    public List<ClientDTO> getClientsForDJ(Long djId) {
        logger.info("Fetching clients for DJ ID: {} (lazy loading)", djId);
        
        // Find DJ
        DJ dj = djRepository.findById(djId)
                .orElseThrow(() -> new RuntimeException("DJ not found with ID: " + djId));
        
        // Lookup tenant schema name from master.tenants table
        List<Tenant> tenants = tenantRepository.findByDjId(djId);
        if (tenants.isEmpty()) {
            throw new RuntimeException("Tenant schema not found for DJ ID: " + djId);
        }
        
        Tenant tenant = tenants.get(0);
        String schemaName = tenant.getSchemaName();
        logger.info("Switching to tenant schema: {}", schemaName);
        
        // Switch Hibernate context to tenant schema using ThreadLocal
        TenantContext.setCurrentSchema(schemaName);
        
        try {
            // Query clients from tenant schema
            List<Client> clients = clientRepository.findAll();
            logger.info("Found {} clients in schema {}", clients.size(), schemaName);
            
            // Convert to DTOs
            return clients.stream()
                    .map(client -> {
                        ClientDTO dto = new ClientDTO();
                        dto.setId(client.getId());
                        dto.setEmail(client.getEmail());
                        dto.setFirstName(client.getFirstName());
                        dto.setLastName(client.getLastName());
                        dto.setCreatedAt(client.getCreatedAt());
                        return dto;
                    })
                    .collect(Collectors.toList());
        } finally {
            // Clear tenant context after query
            TenantContext.clear();
        }
    }
}

