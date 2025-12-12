package com.interior.estimator.modules.projects;

import com.interior.estimator.tenant.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
@Slf4j
public class ProjectController {

    private final ProjectRepository projectRepository;

    @GetMapping
    public ResponseEntity<List<Project>> getAll() {
        return ResponseEntity.ok(projectRepository.findAllByTenantId(TenantContext.getTenantId()));
    }

    @PostMapping
    public ResponseEntity<Project> create(@Valid @RequestBody Project project) {
        log.info("Creating new project: {}", project.getName());
        project.assignTenant();
        return ResponseEntity.ok(projectRepository.save(project));
    }
}
