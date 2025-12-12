package com.interior.estimator.modules.units;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface UnitRepository extends MongoRepository<Unit, String> {
    List<Unit> findAllByTenantId(String tenantId);
}
