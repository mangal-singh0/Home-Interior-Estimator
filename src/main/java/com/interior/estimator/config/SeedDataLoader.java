package com.interior.estimator.config;

import com.interior.estimator.modules.auth.*;
import com.interior.estimator.modules.categories.Category;
import com.interior.estimator.modules.categories.CategoryRepository;
import com.interior.estimator.modules.materials.*;
import com.interior.estimator.modules.products.*;
import com.interior.estimator.modules.units.Unit;
import com.interior.estimator.modules.units.UnitRepository;
import com.interior.estimator.tenant.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class SeedDataLoader implements CommandLineRunner {

    private final TenantRepository tenantRepository;
    private final AppUserRepository userRepository;
    private final UnitRepository unitRepository;
    private final CategoryRepository categoryRepository;
    private final MaterialRepository materialRepository;
    private final MaterialRateRepository rateRepository;
    private final ProductRepository productRepository;
    private final ProductRecipeRepository recipeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (tenantRepository.count() > 0) return;

        System.out.println("Seeding default data...");

        // 1. Tenant
        Tenant tenant = new Tenant();
        tenant.setName("Demo Tenant");
        tenant.setSlug("demo");
        tenant.setSettings(Collections.emptyMap());
        tenantRepository.save(tenant);
        
        // Mock Context
        TenantContext.setTenantId(tenant.getId());

        // 2. User
        AppUser admin = new AppUser();
        admin.setTenantId(tenant.getId());
        admin.setUsername("admin");
        admin.setPasswordHash(passwordEncoder.encode("admin123"));
        admin.setDisplayName("Admin User");
        admin.setRole(AppUser.UserRole.TENANT_ADMIN);
        userRepository.save(admin);

        // 3. Units
        Unit sqft = createUnit("SQFT", "Square Feet");
        Unit nos = createUnit("NOS", "Numbers");
        Unit kg = createUnit("KG", "Kilogram");
        Unit ltr = createUnit("LTR", "Liter");

        // 4. Categories
        Category wood = createCategory("Wood", "Plywood and wood items");
        Category hardware = createCategory("Hardware", "Hinges, screws, handles");
        Category finish = createCategory("Finish", "Laminates, paints");

        // 5. Materials
        Material plywood18 = createMaterial("18mm Plywood", wood, sqft, 85.0);
        Material fevicol = createMaterial("Fevicol", finish, kg, 300.0);
        Material laminate = createMaterial("1mm Laminate", finish, sqft, 45.0);
        Material hinge = createMaterial("Auto Hinge", hardware, nos, 150.0);

        // 6. Products
        Product wardrobe = createProduct("Wardrobe 2-Door", "WD-001", "Standard Wardrobe");
        
        // 7. Recipe
        ProductRecipe recipe = new ProductRecipe();
        recipe.setProductId(wardrobe.getId());
        recipe.setTenantId(tenant.getId());
        
        // 40 sqft plywood per wardrobe approx (just example formula)
        // Formula: (area * 3) if area provided, else fixed.
        // Let's use specific: "ceil(project.area * 0.8)" or just "40 * count" if count is 1.
        // Assuming user inputs dims, we can say: 
        // Plywood = (((height * width) * depth_factor) / 144) * ...
        // Simple Example: 18mm Ply = (Height * Width * Depth_Count) / 1000... 
        // Let's rely on standard 'area' variable if context provides it, or just a fixed value for Demo.
        
        // Recipe: 18mm Plywood = Area * 3 (layers? just dummy)
        ProductRecipe.RecipeItem plyItem = new ProductRecipe.RecipeItem(plywood18.getId(), ProductRecipe.RecipeItem.ItemType.MATERIAL, "project.area * 3");
        
        // Recipe: Laminate = Area * 1.2
        ProductRecipe.RecipeItem lamItem = new ProductRecipe.RecipeItem(laminate.getId(), ProductRecipe.RecipeItem.ItemType.MATERIAL, "project.area * 1.2");
        
        // Recipe: Fevicol = Area * 0.1
        ProductRecipe.RecipeItem glueItem = new ProductRecipe.RecipeItem(fevicol.getId(), ProductRecipe.RecipeItem.ItemType.MATERIAL, "project.area * 0.1");

        // Recipe: Hinges = 4 per unit -> 4 * count
        ProductRecipe.RecipeItem hingeItem = new ProductRecipe.RecipeItem(hinge.getId(), ProductRecipe.RecipeItem.ItemType.MATERIAL, "4 * count");

        recipe.setItems(List.of(plyItem, lamItem, glueItem, hingeItem));
        recipeRepository.save(recipe);

        System.out.println("Seeding completed. Admin: admin/admin123");
        
        TenantContext.clear();
    }

    private Unit createUnit(String symbol, String name) {
        Unit u = new Unit();
        u.setSymbol(symbol);
        u.setName(name);
        u.assignTenant();
        return unitRepository.save(u);
    }
    
    private Category createCategory(String name, String desc) {
        Category c = new Category();
        c.setName(name);
        c.setDescription(desc);
        c.assignTenant();
        return categoryRepository.save(c);
    }

    private Material createMaterial(String name, Category cat, Unit unit, double rate) {
        Material m = new Material();
        m.setName(name);
        m.setCategoryId(cat.getId());
        m.setUnitId(unit.getId());
        m.setCurrentRate(BigDecimal.valueOf(rate));
        m.assignTenant();
        m = materialRepository.save(m);
        
        MaterialRate mr = new MaterialRate();
        mr.setMaterialId(m.getId());
        mr.setRate(BigDecimal.valueOf(rate));
        mr.setEffectiveDate(LocalDate.now());
        mr.assignTenant();
        rateRepository.save(mr);
        
        return m;
    }
    
    private Product createProduct(String name, String code, String desc) {
        Product p = new Product();
        p.setName(name);
        p.setCode(code);
        p.setDescription(desc);
        p.assignTenant();
        return productRepository.save(p);
    }
}
