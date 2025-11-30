package com.paradisul.djilor.model.master;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "tenants", schema = "master")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Tenant {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotNull(message = "DJ ID is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dj_id", nullable = false)
    private DJ dj;
    
    @NotBlank(message = "Schema name is required")
    @Column(name = "schema_name", nullable = false, unique = true)
    private String schemaName;
    
    @NotBlank(message = "Status is required")
    @Column(nullable = false)
    private String status = "ACTIVE";
    
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    /**
     * Generate schema name using pattern: tenant_{DJ_ID}
     */
    public static String generateSchemaName(Long djId) {
        return "tenant_" + djId;
    }
}

