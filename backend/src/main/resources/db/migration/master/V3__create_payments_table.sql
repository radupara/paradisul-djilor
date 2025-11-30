CREATE TABLE IF NOT EXISTS master.payments (
    id BIGSERIAL PRIMARY KEY,
    dj_id BIGINT NOT NULL,
    client_id VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    stripe_payment_id VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_dj FOREIGN KEY (dj_id) REFERENCES master.djs(id) ON DELETE CASCADE
);

CREATE INDEX idx_payments_dj_id ON master.payments(dj_id);
CREATE INDEX idx_payments_stripe_payment_id ON master.payments(stripe_payment_id);

