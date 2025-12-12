package com.interior.estimator.modules.estimates;

import com.interior.estimator.common.BaseEntity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import org.springframework.data.mongodb.core.mapping.Document;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "estimates")
public class Estimate extends BaseEntity {
    private String projectId;
    private BigDecimal totalCost;
    private List<EstimateLine> lines;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EstimateLine {
        private String productId;
        private String productName;
        private Map<String, Double> inputDims;
        private int count;
        
        private BigDecimal totalLineCost;
        private List<MaterialBreakdown> breakdowns;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MaterialBreakdown {
        private String materialId;
        private String materialName;
        private double quantity;
        private String unitName;
        private BigDecimal rate;
        private BigDecimal cost;
    }
}
