package com.paradisul.djilor.repository.master;

import com.paradisul.djilor.model.master.DJ;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DJRepository extends JpaRepository<DJ, Long> {
    Optional<DJ> findByEmail(String email);
}

