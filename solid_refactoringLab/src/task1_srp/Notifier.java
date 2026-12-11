package task1_srp;

/**
 * Sends user notifications (Single Responsibility: notification delivery only).
 */
public class Notifier {

    public void sendWelcome(String email) {
        System.out.println("Email sent to " + email);
    }
}
