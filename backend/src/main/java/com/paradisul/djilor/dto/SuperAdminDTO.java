package com.paradisul.djilor.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SuperAdminDTO {
    private Long id;
    private String email;
    private LocalDateTime createdAt;
    private List<ClientDTO> clients; // Only populated when lazy loaded
}

