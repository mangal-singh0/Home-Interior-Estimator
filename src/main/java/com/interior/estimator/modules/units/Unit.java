package com.interior.estimator.modules.units;

import com.interior.estimator.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "units")
public class Unit extends BaseEntity {
    private String name;
    private String symbol;
}
