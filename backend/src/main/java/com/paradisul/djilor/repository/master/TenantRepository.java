package com.paradisul.djilor.repository.master;

import com.paradisul.djilor.model.master.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long> {
    List<Tenant> findByDjId(Long djId);
    Optional<Tenant> findBySchemaName(String schemaName);
}

