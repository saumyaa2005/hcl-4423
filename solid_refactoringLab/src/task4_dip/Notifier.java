package task4_dip;

/**
 * Notification abstraction (Dependency Inversion Principle).
 * High-level UserService depends on this interface rather than concrete email/SMS classes.
 */
public interface Notifier {

    void notifyUser(String recipient, String message);
}
