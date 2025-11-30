package com.paradisul.djilor.controller;

import com.paradisul.djilor.dto.ClientDTO;
import com.paradisul.djilor.dto.SuperAdminDTO;
import com.paradisul.djilor.model.master.DJ;
import com.paradisul.djilor.model.master.Tenant;
import com.paradisul.djilor.model.tenant.Client;
import com.paradisul.djilor.repository.master.DJRepository;
import com.paradisul.djilor.repository.master.TenantRepository;
import com.paradisul.djilor.repository.tenant.ClientRepository;
import com.paradisul.djilor.service.SuperAdminService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(SuperAdminController.class)
class SuperAdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private SuperAdminService superAdminService;

    @MockBean
    private DJRepository djRepository;

    @MockBean
    private TenantRepository tenantRepository;

    @MockBean
    private ClientRepository clientRepository;

    @Test
    @WithMockUser(roles = "SUPER_ADMIN")
    void testGetAllDJsReturnsDJListFromMasterSchema() throws Exception {
        // Test GET /api/super-admin/djs returns DJ list from master schema
        SuperAdminDTO dj1 = new SuperAdminDTO(1L, "dj1@example.com", LocalDateTime.now(), null);
        SuperAdminDTO dj2 = new SuperAdminDTO(2L, "dj2@example.com", LocalDateTime.now(), null);
        List<SuperAdminDTO> djs = Arrays.asList(dj1, dj2);

        when(superAdminService.getAllDJs()).thenReturn(djs);

        mockMvc.perform(get("/api/super-admin/djs")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1L))
                .andExpect(jsonPath("$[0].email").value("dj1@example.com"))
                .andExpect(jsonPath("$[0].clients").doesNotExist());
    }

    @Test
    @WithMockUser(roles = "SUPER_ADMIN")
    void testGetClientsForDJLazyLoadsClientsFromTenantSchema() throws Exception {
        // Test GET /api/super-admin/djs/{djId}/clients lazy loads clients from tenant schema
        ClientDTO client1 = new ClientDTO(1L, "client1@example.com", "John", "Doe", LocalDateTime.now());
        ClientDTO client2 = new ClientDTO(2L, "client2@example.com", "Jane", "Smith", LocalDateTime.now());
        List<ClientDTO> clients = Arrays.asList(client1, client2);

        when(superAdminService.getClientsForDJ(1L)).thenReturn(clients);

        mockMvc.perform(get("/api/super-admin/djs/1/clients")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").value(1L))
                .andExpect(jsonPath("$[0].email").value("client1@example.com"))
                .andExpect(jsonPath("$[0].firstName").value("John"));
    }

    @Test
    @WithMockUser(roles = "DJ")
    void testSuperAdminAuthorizationEnforced() throws Exception {
        // Test Super Admin authorization enforced - DJ role should be denied
        mockMvc.perform(get("/api/super-admin/djs")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }
}

