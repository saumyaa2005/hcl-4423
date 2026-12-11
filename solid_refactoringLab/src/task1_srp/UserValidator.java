package task1_srp;

/**
 * Validates user registration input (Single Responsibility: validation only).
 */
public class UserValidator {

    public void validate(String email, String password) {
        if (email == null || !email.contains("@") || email.isBlank()) {
            throw new IllegalArgumentException("Invalid email address: " + email);
        }
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Password must not be empty");
        }
    }
}
