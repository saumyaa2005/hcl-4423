package task1_srp;

/**
 * Handles user persistence (Single Responsibility: data storage only).
 */
public class UserRepository {

    public void save(String email, String password) {
        System.out.println("INSERT INTO users (email) VALUES ('" + email + "')");
    }
}
