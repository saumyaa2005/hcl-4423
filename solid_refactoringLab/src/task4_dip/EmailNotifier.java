package task4_dip;

/**
 * Concrete Email notification channel.
 */
public class EmailNotifier implements Notifier {

    @Override
    public void notifyUser(String recipient, String message) {
        System.out.println("Email sent to " + recipient + ": " + message);
    }
}
