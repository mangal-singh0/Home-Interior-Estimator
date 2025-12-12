package com.interior.estimator.modules.materials;

import com.interior.estimator.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.mongodb.core.mapping.Document;
import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "materials")
public class Material extends BaseEntity {
    private String name;
    private String categoryId;
    private String unitId;
    private BigDecimal currentRate; // Cached current rate
}
