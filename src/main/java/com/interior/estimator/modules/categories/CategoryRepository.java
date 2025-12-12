package com.interior.estimator.modules.categories;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface CategoryRepository extends MongoRepository<Category, String> {
    List<Category> findAllByTenantId(String tenantId);
}
