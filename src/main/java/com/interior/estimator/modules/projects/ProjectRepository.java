package com.interior.estimator.modules.projects;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ProjectRepository extends MongoRepository<Project, String> {
    List<Project> findAllByTenantId(String tenantId);
}
