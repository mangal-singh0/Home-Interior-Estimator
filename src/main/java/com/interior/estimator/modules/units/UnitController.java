package com.interior.estimator.modules.units;

import com.interior.estimator.tenant.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/units")
@RequiredArgsConstructor
@Slf4j
public class UnitController {

    private final UnitRepository unitRepository;

    @GetMapping
    public ResponseEntity<List<Unit>> getAll() {
        return ResponseEntity.ok(unitRepository.findAllByTenantId(TenantContext.getTenantId()));
    }

    @PostMapping
    public Unit create(@RequestBody Unit unit) {
        log.info("Creating unit: {}", unit.getName());
        unit.assignTenant();
        return unitRepository.save(unit);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Unit> update(@PathVariable String id, @RequestBody Unit unitRequest) {
        Unit unit = unitRepository.findById(id)
                .filter(u -> u.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Unit not found"));
        
        unit.setName(unitRequest.getName());
        unit.setSymbol(unitRequest.getSymbol());
        return ResponseEntity.ok(unitRepository.save(unit));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        Unit unit = unitRepository.findById(id)
                .filter(u -> u.getTenantId().equals(TenantContext.getTenantId()))
                .orElseThrow(() -> new IllegalArgumentException("Unit not found"));
        
        unitRepository.delete(unit);
        return ResponseEntity.ok().build();
    }
}
