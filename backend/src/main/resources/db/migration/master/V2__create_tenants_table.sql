CREATE TABLE IF NOT EXISTS master.tenants (
    id BIGSERIAL PRIMARY KEY,
    dj_id BIGINT NOT NULL,
    schema_name VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tenants_dj FOREIGN KEY (dj_id) REFERENCES master.djs(id) ON DELETE CASCADE
);

CREATE INDEX idx_tenants_dj_id ON master.tenants(dj_id);
CREATE INDEX idx_tenants_schema_name ON master.tenants(schema_name);

