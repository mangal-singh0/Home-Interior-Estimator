package com.interior.estimator.modules.projects;

import com.interior.estimator.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "projects")
public class Project extends BaseEntity {
    private String name;
    private String clientName;
    private Double area; // project.area
    private Integer rooms; // project.rooms
    private Map<String, Double> factors = new HashMap<>(); // project.factors.*
    
    // Additional fields if needed
}
