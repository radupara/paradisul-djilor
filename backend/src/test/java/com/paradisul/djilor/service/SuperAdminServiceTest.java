package com.paradisul.djilor.service;

import com.paradisul.djilor.dto.ClientDTO;
import com.paradisul.djilor.dto.SuperAdminDTO;
import com.paradisul.djilor.model.master.DJ;
import com.paradisul.djilor.model.master.Tenant;
import com.paradisul.djilor.model.tenant.Client;
import com.paradisul.djilor.repository.master.DJRepository;
import com.paradisul.djilor.repository.master.TenantRepository;
import com.paradisul.djilor.repository.tenant.ClientRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@SpringBootTest
@ActiveProfiles("test")
class SuperAdminServiceTest {

    @Autowired
    private SuperAdminService superAdminService;

    @MockBean
    private DJRepository djRepository;

    @MockBean
    private TenantRepository tenantRepository;

    @MockBean
    private ClientRepository clientRepository;

    @Test
    void testGetAllDJsReturnsDJListFromMasterSchema() {
        // Test getAllDJs method queries master.djs table
        DJ dj1 = new DJ();
        dj1.setId(1L);
        dj1.setEmail("dj1@example.com");
        dj1.setCreatedAt(LocalDateTime.now());

        DJ dj2 = new DJ();
        dj2.setId(2L);
        dj2.setEmail("dj2@example.com");
        dj2.setCreatedAt(LocalDateTime.now());

        when(djRepository.findAll()).thenReturn(Arrays.asList(dj1, dj2));

        List<SuperAdminDTO> result = superAdminService.getAllDJs();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).getEmail()).isEqualTo("dj1@example.com");
        assertThat(result.get(0).getClients()).isNull(); // Lazy loading - clients not loaded
    }

    @Test
    void testGetClientsForDJSwitchesToTenantSchema() {
        // Test getClientsForDJ method dynamically switches to tenant schema
        DJ dj = new DJ();
        dj.setId(1L);
        dj.setEmail("dj@example.com");

        Tenant tenant = new Tenant();
        tenant.setId(1L);
        tenant.setDj(dj);
        tenant.setSchemaName("tenant_1");

        Client client = new Client();
        client.setId(1L);
        client.setEmail("client@example.com");
        client.setFirstName("John");
        client.setLastName("Doe");
        client.setCreatedAt(LocalDateTime.now());

        when(djRepository.findById(1L)).thenReturn(Optional.of(dj));
        when(tenantRepository.findByDjId(1L)).thenReturn(Arrays.asList(tenant));
        when(clientRepository.findAll()).thenReturn(Arrays.asList(client));

        List<ClientDTO> result = superAdminService.getClientsForDJ(1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getEmail()).isEqualTo("client@example.com");
        assertThat(result.get(0).getFirstName()).isEqualTo("John");
    }

    @Test
    void testLazyLoadingOnlyFetchesClientsWhenRequested() {
        // Test lazy loading only fetches clients when requested
        DJ dj = new DJ();
        dj.setId(1L);
        dj.setEmail("dj@example.com");

        when(djRepository.findAll()).thenReturn(Arrays.asList(dj));

        List<SuperAdminDTO> djs = superAdminService.getAllDJs();
        assertThat(djs.get(0).getClients()).isNull(); // Clients not loaded in initial list

        // Clients should only be loaded when explicitly requested via getClientsForDJ
        Tenant tenant = new Tenant();
        tenant.setSchemaName("tenant_1");
        when(djRepository.findById(1L)).thenReturn(Optional.of(dj));
        when(tenantRepository.findByDjId(1L)).thenReturn(Arrays.asList(tenant));
        when(clientRepository.findAll()).thenReturn(Arrays.asList());

        List<ClientDTO> clients = superAdminService.getClientsForDJ(1L);
        assertThat(clients).isNotNull(); // Now clients are loaded
    }
}

