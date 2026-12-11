package task4_dip;

/**
 * New notification channel added without modifying UserService (OCP + DIP).
 */
public class SmsNotifier implements Notifier {

    @Override
    public void notifyUser(String recipient, String message) {
        System.out.println("SMS sent to " + recipient + ": " + message);
    }
}
