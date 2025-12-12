package com.interior.estimator.modules.categories;

import com.interior.estimator.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "categories")
public class Category extends BaseEntity {
    private String name;
    private String description;
}
