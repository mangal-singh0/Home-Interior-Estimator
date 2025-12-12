package com.interior.estimator.modules.auth;

import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Data
@Document(collection = "tenants")
public class Tenant {

    @Id
    private String id;
    private String name;
    private String slug;
    private Map<String, Object> settings;
    
    @CreatedDate
    private LocalDateTime createdAt;

    public Tenant() {
        this.id = UUID.randomUUID().toString();
    }
}
