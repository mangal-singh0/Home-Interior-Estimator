package com.interior.estimator.modules.materials;

import com.interior.estimator.tenant.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/materials")
@RequiredArgsConstructor
@Slf4j
public class MaterialController {

    private final MaterialRepository materialRepository;
    private final MaterialRateRepository rateRepository;

    @GetMapping
    public ResponseEntity<List<Material>> getAll() {
        return ResponseEntity.ok(materialRepository.findAllByTenantId(TenantContext.getTenantId()));
    }

    @PostMapping
    public ResponseEntity<Material> create(@Valid @RequestBody Material material) {
        log.info("Creating material: {}", material.getName());
        material.assignTenant();
        return ResponseEntity.ok(materialRepository.save(material));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Material> get(@PathVariable String id) {
        return materialRepository.findById(id)
                .filter(m -> m.getTenantId().equals(TenantContext.getTenantId()))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Rate Endpoints

    @PostMapping("/{id}/rates")
    public ResponseEntity<MaterialRate> addRate(@PathVariable String id, @RequestBody MaterialRate rate) {
        Material material = materialRepository.findById(id)
                .filter(m -> m.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Material not found"));

        rate.setMaterialId(id);
        rate.assignTenant();
        if (rate.getEffectiveDate() == null) {
            rate.setEffectiveDate(LocalDate.now());
        }
        
        MaterialRate savedRate = rateRepository.save(rate);
        
        // Update cached current rate if this is the newest or only rate
        // Simplified: always update current rate for now or check date
        material.setCurrentRate(savedRate.getRate());
        materialRepository.save(material);

        return ResponseEntity.ok(savedRate);
    }

    @GetMapping("/{id}/rates")
    public ResponseEntity<List<MaterialRate>> getRates(@PathVariable String id) {
        // Validate material ownership
        materialRepository.findById(id)
                .filter(m -> m.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Material not found"));

        return ResponseEntity.ok(rateRepository.findAllByMaterialIdOrderByEffectiveDateDesc(id));
    }
}
