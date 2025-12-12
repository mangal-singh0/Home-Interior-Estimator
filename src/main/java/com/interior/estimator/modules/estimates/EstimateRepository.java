package com.interior.estimator.modules.estimates;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface EstimateRepository extends MongoRepository<Estimate, String> {
    List<Estimate> findAllByTenantId(String tenantId);
    List<Estimate> findAllByProjectId(String projectId);
}
