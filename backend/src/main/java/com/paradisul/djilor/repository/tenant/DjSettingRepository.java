package com.paradisul.djilor.repository.tenant;

import com.paradisul.djilor.model.tenant.DjSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DjSettingRepository extends JpaRepository<DjSetting, Long> {
}

