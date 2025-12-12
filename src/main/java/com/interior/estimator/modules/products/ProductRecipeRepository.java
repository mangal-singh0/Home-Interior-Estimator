package com.interior.estimator.modules.products;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface ProductRecipeRepository extends MongoRepository<ProductRecipe, String> {
    Optional<ProductRecipe> findByProductId(String productId);
}
