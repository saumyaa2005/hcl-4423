package task2_ocp;

/**
 * New shipping rule added without modifying ShippingCostCalculator or existing strategies (OCP).
 */
public class SameDayShipping implements ShippingStrategy {

    @Override
    public double calculateCost(double weightKg) {
        ShippingStrategy.validateWeight(weightKg);
        return 250.0 + (weightKg * 40.0);
    }
}
