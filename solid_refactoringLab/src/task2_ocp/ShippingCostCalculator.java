package task2_ocp;

/**
 * Calculates shipping cost via abstraction instead of type-based if/else chains (OCP).
 */
public class ShippingCostCalculator {

    public double calculate(ShippingStrategy strategy, double weightKg) {
        if (strategy == null) {
            throw new IllegalArgumentException("Shipping strategy must not be null");
        }
        return strategy.calculateCost(weightKg);
    }
}
