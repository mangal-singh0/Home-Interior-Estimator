package com.interior.estimator.modules.materials;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface MaterialRepository extends MongoRepository<Material, String> {
    List<Material> findAllByTenantId(String tenantId);
}
