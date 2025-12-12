package com.interior.estimator.modules.auth;

import com.interior.estimator.tenant.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/tenant")
@RequiredArgsConstructor
public class TenantController {

    private final TenantRepository tenantRepository;

    @GetMapping("/settings")
    public ResponseEntity<Map<String, Object>> getSettings() {
        String tenantId = TenantContext.getTenantId();
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found"));
        return ResponseEntity.ok(tenant.getSettings());
    }

    @PutMapping("/settings")
    public ResponseEntity<Tenant> updateSettings(@RequestBody Map<String, Object> settings) {
        String tenantId = TenantContext.getTenantId();
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found"));
        
        tenant.setSettings(settings);
        return ResponseEntity.ok(tenantRepository.save(tenant));
    }
}
