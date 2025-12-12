package com.interior.estimator.modules.categories;

import com.interior.estimator.tenant.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
@Slf4j
public class CategoryController {

    private final CategoryRepository categoryRepository;

    @GetMapping
    public ResponseEntity<List<Category>> getAll() {
        return ResponseEntity.ok(categoryRepository.findAllByTenantId(TenantContext.getTenantId()));
    }

    @PostMapping
    public Category create(@RequestBody Category category) {
        log.info("Creating category: {}", category.getName());
        return categoryRepository.save(category);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Category> update(@PathVariable String id, @RequestBody Category categoryRequest) {
        Category category = categoryRepository.findById(id)
                .filter(c -> c.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        
        category.setName(categoryRequest.getName());
        category.setDescription(categoryRequest.getDescription());
        return ResponseEntity.ok(categoryRepository.save(category));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        Category category = categoryRepository.findById(id)
                .filter(c -> c.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        
        categoryRepository.delete(category);
        return ResponseEntity.ok().build();
    }
}
