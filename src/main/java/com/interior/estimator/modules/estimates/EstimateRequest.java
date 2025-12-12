package com.interior.estimator.modules.estimates;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class EstimateRequest {
    private String projectId;
    private List<ProductSelection> products;

    @Data
    public static class ProductSelection {
        private String productId;
        private int count;
        private Map<String, Double> dims; // height, width, depth
    }
}
