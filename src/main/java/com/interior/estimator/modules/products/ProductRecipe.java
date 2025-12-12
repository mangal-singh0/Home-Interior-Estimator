package com.interior.estimator.modules.products;

import com.interior.estimator.common.BaseEntity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@Document(collection = "product_recipes")
public class ProductRecipe extends BaseEntity {
    private String productId;
    private List<RecipeItem> items; // The BOM

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecipeItem {
        private String materialId; // Can be material or sub-product
        private ItemType type; 
        private String formula; // Expression e.g. "ceil(project.area * 0.1)"
        
        public enum ItemType {
            MATERIAL,
            PRODUCT
        }
    }
}
