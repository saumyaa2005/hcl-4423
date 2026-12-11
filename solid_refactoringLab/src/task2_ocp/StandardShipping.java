package task2_ocp;

/**
 * Standard ground shipping rule.
 */
public class StandardShipping implements ShippingStrategy {

    @Override
    public double calculateCost(double weightKg) {
        ShippingStrategy.validateWeight(weightKg);
        return 50.0 + (weightKg * 10.0);
    }
}
