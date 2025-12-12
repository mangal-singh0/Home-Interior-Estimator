package com.interior.estimator.modules.products;

import com.interior.estimator.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "products")
public class Product extends BaseEntity {
    private String name;
    private String code;
    private String description;
    private String unitId; // e.g. NOS or MTR (Output unit)
}
