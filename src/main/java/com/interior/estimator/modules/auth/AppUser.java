package com.interior.estimator.modules.auth;

import com.interior.estimator.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "app_users")
public class AppUser extends BaseEntity {
    private String username;
    private String passwordHash;
    private String displayName;
    private UserRole role;
    
    public enum UserRole {
        TENANT_ADMIN,
        ESTIMATOR,
        VIEWER
    }
}
