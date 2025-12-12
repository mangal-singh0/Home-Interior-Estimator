package com.interior.estimator.modules.materials;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface MaterialRateRepository extends MongoRepository<MaterialRate, String> {
    List<MaterialRate> findAllByMaterialIdOrderByEffectiveDateDesc(String materialId);
}
