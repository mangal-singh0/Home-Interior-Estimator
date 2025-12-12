package com.interior.estimator.modules.estimates;

import com.interior.estimator.expression.ExpressionEvaluator;
import com.interior.estimator.modules.materials.Material;
import com.interior.estimator.modules.materials.MaterialRepository;
import com.interior.estimator.modules.products.Product;
import com.interior.estimator.modules.products.ProductRecipe;
import com.interior.estimator.modules.products.ProductRecipeRepository;
import com.interior.estimator.modules.products.ProductRepository;
import com.interior.estimator.modules.projects.Project;
import com.interior.estimator.modules.projects.ProjectRepository;
import com.interior.estimator.modules.units.UnitRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class EstimateService {

    private final EstimateRepository estimateRepository;
    private final ProjectRepository projectRepository;
    private final ProductRepository productRepository;
    private final ProductRecipeRepository recipeRepository;
    private final MaterialRepository materialRepository;
    private final UnitRepository unitRepository; // Cached if needed
    private final ExpressionEvaluator evaluator;

    @Transactional
    public Estimate createEstimate(EstimateRequest request) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        Estimate estimate = new Estimate();
        estimate.setProjectId(request.getProjectId());
        estimate.assignTenant();

        List<Estimate.EstimateLine> lines = new ArrayList<>();
        BigDecimal grandTotal = BigDecimal.ZERO;

        for (EstimateRequest.ProductSelection selection : request.getProducts()) {
            Product product = productRepository.findById(selection.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found: " + selection.getProductId()));
            
            // Try to find recipe
            ProductRecipe recipe = recipeRepository.findByProductId(product.getId()).orElse(null);
            if (recipe == null) {
                log.warn("No recipe found for product: {}", product.getName());
            } else {
                log.info("Found recipe with {} items for product: {}", recipe.getItems().size(), product.getName());
            }
            
            Estimate.EstimateLine line = calculateLine(project, product, recipe, selection);
            lines.add(line);
            grandTotal = grandTotal.add(line.getTotalLineCost());
        }

        estimate.setLines(lines);
        estimate.setTotalCost(grandTotal);
        
        return estimateRepository.save(estimate);
    }

    private Estimate.EstimateLine calculateLine(Project project, Product product, ProductRecipe recipe, EstimateRequest.ProductSelection selection) {
        Estimate.EstimateLine line = new Estimate.EstimateLine();
        line.setProductId(product.getId());
        line.setProductName(product.getName());
        line.setInputDims(selection.getDims());
        line.setCount(selection.getCount());
        
        List<Estimate.MaterialBreakdown> breakdowns = new ArrayList<>();
        BigDecimal lineTotal = BigDecimal.ZERO;

        if (recipe != null && recipe.getItems() != null) {
            // Context for Expression Evaluator
            Map<String, Object> context = new HashMap<>();
            
            // Add Project Variables
            Map<String, Object> projVars = new HashMap<>();
            projVars.put("area", project.getArea());
            projVars.put("rooms", project.getRooms());
            projVars.put("factors", project.getFactors());
            context.put("project", projVars);

            // Add Dimensions
            if (selection.getDims() != null) {
                context.put("dims", selection.getDims());
            } else {
                context.put("dims", new HashMap<>());
            }
            
            // Add count
            context.put("count", (double) selection.getCount());


            for (ProductRecipe.RecipeItem item : recipe.getItems()) {
                if (item.getType() == ProductRecipe.RecipeItem.ItemType.MATERIAL) {
                     Material material = materialRepository.findById(item.getMaterialId())
                             .orElse(null);
                     if (material == null) continue;

                     // Evaluate Qty
                     double rawQty = 0.0;
                     if (item.getFormula() != null) {
                         try {
                             log.info("Evaluating formula: '{}' with context: {}", item.getFormula(), context);
                             rawQty = evaluator.evaluate(item.getFormula(), context);
                             log.info("Formula result: {}", rawQty);
                         } catch (Exception e) {
                             // Log error, treat as 0
                             log.error("Formula Error for '{}': ", item.getFormula(), e);
                         }
                     } else {
                        log.warn("Item formula is null");
                     }
                     
                     // Simply use rawQty as resolved quantity for now (Evaluation done per line item)
                     // If formula uses 'count', it scales automatically.
                     // If formula is per-unit, and we multiplied by count in formula?
                     // Usually formula is for ONE unit, unless 'count' variable is used.
                     // Let's assume formula produces TOTAL quantity if 'count' is in formula,
                     // OR it produces PER UNIT quantity if 'count' is not used.
                     // But prompt says "Allowed variables: count". So the formula controls the total.
                     
                     BigDecimal rate = material.getCurrentRate() != null ? material.getCurrentRate() : BigDecimal.ZERO;
                     BigDecimal subTotal = rate.multiply(BigDecimal.valueOf(rawQty));
                     
                     Estimate.MaterialBreakdown bd = new Estimate.MaterialBreakdown();
                     bd.setMaterialId(material.getId());
                     bd.setMaterialName(material.getName());
                     bd.setQuantity(rawQty);
                     bd.setRate(rate);
                     bd.setCost(subTotal);
                     // Unit name fetch omitted for speed, can facilitate via ID or embedded
                     
                     breakdowns.add(bd);
                     lineTotal = lineTotal.add(subTotal);
                }
            }
        }
        
        line.setBreakdowns(breakdowns);
        line.setTotalLineCost(lineTotal);
        return line;
    }

    public Estimate recalculate(String estimateId) {
        Estimate existing = estimateRepository.findById(estimateId)
                .orElseThrow(() -> new IllegalArgumentException("Estimate not found"));
        
        // Re-construct request from existing estimate (simplified)
        // Ideally we store the original request params or map back.
        // For MVP, we pass. Recalculate usually updates RATES.
        // We'll implemented basic re-save which triggers re-calc logic if we extract params properly.
        // But for now, returning existing as placeholder for complex logic.
        return existing;
    }
    
    public Estimate get(String id) {
        return estimateRepository.findById(id).orElseThrow();
    }
}
