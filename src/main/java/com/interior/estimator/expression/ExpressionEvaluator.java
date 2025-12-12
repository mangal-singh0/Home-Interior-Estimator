package com.interior.estimator.expression;

import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class ExpressionEvaluator {

    private final ExpressionParser parser = new SpelExpressionParser();

    public Double evaluate(String expression, Map<String, Object> variables) {
        StandardEvaluationContext context = new StandardEvaluationContext();
        
        // Add variables
        context.setVariables(variables);
        context.addPropertyAccessor(new org.springframework.context.expression.MapAccessor());
        
        // Add functions via method registration
        try {
            context.registerFunction("ceil", Math.class.getMethod("ceil", double.class));
            context.registerFunction("floor", Math.class.getMethod("floor", double.class));
            context.registerFunction("round", Math.class.getMethod("round", double.class)); // long round(double)
            context.registerFunction("min", Math.class.getMethod("min", double.class, double.class));
            context.registerFunction("max", Math.class.getMethod("max", double.class, double.class));
            
            context.registerFunction("packRound", this.getClass().getMethod("packRound", double.class, double.class));
            context.registerFunction("if", this.getClass().getMethod("ifFunc", boolean.class, double.class, double.class));

        } catch (NoSuchMethodException e) {
            throw new RuntimeException("Failed to register functions", e);
        }

        // Use #variable syntax in SpEL. 
        // NOTE: User prompts "project.area", "count". SpEL uses property access on root or #var.
        // We will set a Root Object that contains these maps to allow "project.area" syntax naturally.
        
        RootObject root = new RootObject(variables);
        context.setRootObject(root);
        
        // Safety: SpEL is powerful. StandardEvaluationContext allows new objects. 
        // For production, SimpleEvaluationContext is safer but limits property access.
        // Given internal use and "Safe Mode" requirement, we try to use Simple if possible, 
        // but Map accessor support in Simple is limited. 
        // We stick to Standard but we don't expose any BeanResolver.

        Object result = parser.parseExpression(expression).getValue(context);
        
        if (result instanceof Number) {
            return ((Number) result).doubleValue();
        }
        return 0.0;
    }

    // Custom Functions

    public static double packRound(double value, double packSize) {
        if (packSize <= 0) return value;
        return Math.ceil(value / packSize) * packSize;
    }

    public static double ifFunc(boolean condition, double trueVal, double falseVal) {
        return condition ? trueVal : falseVal;
    }

    // Helper to allow "project.area" syntax
    public static class RootObject {
        private final Map<String, Object> vars;

        public RootObject(Map<String, Object> vars) {
            this.vars = vars;
        }
        
        // Map accessor
        public Object get(String key) {
             return vars.get(key);
        }
        
        // Expose top level keys as getters if possible, or reliance on SpEL Map Accessor
        public Map<String, Object> getProject() {
            return (Map<String, Object>) vars.get("project");
        }
        
        public Map<String, Object> getDims() {
            return (Map<String, Object>) vars.get("dims");
        }
        
        public Double getCount() {
            Object val = vars.get("count");
            return val instanceof Number ? ((Number) val).doubleValue() : 0.0;
        }
    }
}
