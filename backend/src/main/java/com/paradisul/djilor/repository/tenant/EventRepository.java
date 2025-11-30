package com.paradisul.djilor.repository.tenant;

import com.paradisul.djilor.model.tenant.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByClientId(Long clientId);
}

