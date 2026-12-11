package task2_ocp;

/**
 * Strategy interface for shipping cost calculation (Open/Closed Principle).
 * New shipping rules can be added by implementing this interface without
 * modifying existing calculator or strategy classes.
 */
public interface ShippingStrategy {

    double calculateCost(double weightKg);

    /**
     * Validates that shipment weight is strictly positive.
     */
    static void validateWeight(double weightKg) {
        if (weightKg <= 0) {
            throw new IllegalArgumentException("Weight must be positive");
        }
    }
}
