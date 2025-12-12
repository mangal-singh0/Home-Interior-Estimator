package com.interior.estimator.common;

import com.interior.estimator.tenant.TenantContext;
import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public abstract class BaseEntity {
    
    @Id
    private String id;

    @Field("tenantId")
    private String tenantId;

    @CreatedDate
    private LocalDateTime createdAt;
    
    public BaseEntity() {
        this.id = UUID.randomUUID().toString();
    }
    
    // Call this before saving if needed, or handle via listener
    public void assignTenant() {
        if (this.tenantId == null) {
            this.tenantId = TenantContext.getTenantId();
        }
    }
}
