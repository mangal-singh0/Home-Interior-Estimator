package com.interior.estimator.modules.products;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ProductRepository extends MongoRepository<Product, String> {
    List<Product> findAllByTenantId(String tenantId);
}
