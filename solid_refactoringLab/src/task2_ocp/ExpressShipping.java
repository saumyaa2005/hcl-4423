package task2_ocp;

/**
 * Express air shipping rule.
 */
public class ExpressShipping implements ShippingStrategy {

    @Override
    public double calculateCost(double weightKg) {
        ShippingStrategy.validateWeight(weightKg);
        return 120.0 + (weightKg * 25.0);
    }
}
