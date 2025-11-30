package com.paradisul.djilor.repository.tenant;

import com.paradisul.djilor.model.tenant.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {
}

