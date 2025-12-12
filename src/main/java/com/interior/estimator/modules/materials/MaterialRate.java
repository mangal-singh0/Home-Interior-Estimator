package com.interior.estimator.modules.materials;

import com.interior.estimator.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.mongodb.core.mapping.Document;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "material_rates")
public class MaterialRate extends BaseEntity {
    private String materialId;
    private BigDecimal rate;
    private LocalDate effectiveDate;
}
