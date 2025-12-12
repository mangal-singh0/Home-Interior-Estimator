package com.interior.estimator.modules.products;

import com.interior.estimator.tenant.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@Slf4j
public class ProductController {

    private final ProductRepository productRepository;
    private final ProductRecipeRepository recipeRepository;

    @GetMapping
    public ResponseEntity<List<Product>> getAll() {
        return ResponseEntity.ok(productRepository.findAllByTenantId(TenantContext.getTenantId()));
    }

    @PostMapping
    public ResponseEntity<Product> create(@Valid @RequestBody Product product) {
        log.info("Creating product: {}", product.getName());
        product.assignTenant();
        return ResponseEntity.ok(productRepository.save(product));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> get(@PathVariable String id) {
        return productRepository.findById(id)
                .filter(p -> p.getTenantId().equals(TenantContext.getTenantId()))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Recipe Endpoints

    @PostMapping("/{id}/recipes")
    public ResponseEntity<ProductRecipe> saveRecipe(@PathVariable String id, @RequestBody ProductRecipe recipe) {
        // Validation
        Product product = productRepository.findById(id)
                .filter(p -> p.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        // Check if exists
        ProductRecipe existing = recipeRepository.findByProductId(id).orElse(new ProductRecipe());
        
        existing.setProductId(id);
        existing.setItems(recipe.getItems());
        existing.assignTenant(); // Ensure tenant set
        
        return ResponseEntity.ok(recipeRepository.save(existing));
    }

    @GetMapping("/{id}/recipes")
    public ResponseEntity<ProductRecipe> getRecipe(@PathVariable String id) {
         Product product = productRepository.findById(id)
                .filter(p -> p.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

         return recipeRepository.findByProductId(id)
                 .map(ResponseEntity::ok)
                 .orElse(ResponseEntity.notFound().build());
    }
}
