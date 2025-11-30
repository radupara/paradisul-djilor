package com.paradisul.djilor.controller;

import com.paradisul.djilor.dto.ClientDTO;
import com.paradisul.djilor.dto.SuperAdminDTO;
import com.paradisul.djilor.service.SuperAdminService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/super-admin")
public class SuperAdminController {
    
    private static final Logger logger = LoggerFactory.getLogger(SuperAdminController.class);
    
    @Autowired
    private SuperAdminService superAdminService;
    
    /**
     * GET /api/super-admin/djs
     * List all DJs from master schema
     * Returns DJ list without client data (lazy loading)
     */
    @GetMapping("/djs")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<SuperAdminDTO>> getAllDJs() {
        logger.info("Super Admin requested DJ list");
        try {
            List<SuperAdminDTO> djs = superAdminService.getAllDJs();
            return ResponseEntity.ok(djs);
        } catch (Exception e) {
            logger.error("Error fetching DJ list", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * GET /api/super-admin/djs/{djId}/clients
     * Fetch clients for specific DJ (lazy loading)
     * Dynamically switches to tenant schema to fetch clients
     */
    @GetMapping("/djs/{djId}/clients")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<ClientDTO>> getClientsForDJ(@PathVariable Long djId) {
        logger.info("Super Admin requested clients for DJ ID: {}", djId);
        try {
            List<ClientDTO> clients = superAdminService.getClientsForDJ(djId);
            return ResponseEntity.ok(clients);
        } catch (RuntimeException e) {
            logger.error("Error fetching clients for DJ ID: {}", djId, e);
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

