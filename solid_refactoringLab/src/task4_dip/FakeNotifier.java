package task4_dip;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Fake Notifier test double that records notifications in memory instead of sending real emails.
 */
public class FakeNotifier implements Notifier {

    public record NotificationRecord(String recipient, String message) {
    }

    private final List<NotificationRecord> sentNotifications = new ArrayList<>();

    @Override
    public void notifyUser(String recipient, String message) {
        sentNotifications.add(new NotificationRecord(recipient, message));
    }

    public List<NotificationRecord> getSentNotifications() {
        return Collections.unmodifiableList(sentNotifications);
    }
}
