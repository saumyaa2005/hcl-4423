package task4_dip;

/**
 * Verifies UserService via constructor-injected FakeNotifier (Task 4 - DIP).
 */
public class UserServiceDipTest {

    public static void runTests() {
        testRegisterSendsNotificationViaFake();
        testInvalidEmailSkipsSaveAndNotification();
        System.out.println("Task 4 DIP tests with FakeNotifier passed!");
    }

    private static void testRegisterSendsNotificationViaFake() {
        InMemoryUserRepository repo = new InMemoryUserRepository();
        FakeNotifier fakeNotifier = new FakeNotifier();
        UserService service = new UserService(new UserValidator(), repo, fakeNotifier);

        service.register("saumya@hcl.com", "Secret@123");

        if (!repo.exists("saumya@hcl.com")) {
            throw new AssertionError("Expected user to be saved in repository");
        }
        if (fakeNotifier.getSentNotifications().size() != 1) {
            throw new AssertionError("Expected exactly 1 fake notification");
        }
        FakeNotifier.NotificationRecord record = fakeNotifier.getSentNotifications().get(0);
        if (!"saumya@hcl.com".equals(record.recipient())) {
            throw new AssertionError("Unexpected recipient: " + record.recipient());
        }
    }

    private static void testInvalidEmailSkipsSaveAndNotification() {
        InMemoryUserRepository repo = new InMemoryUserRepository();
        FakeNotifier fakeNotifier = new FakeNotifier();
        UserService service = new UserService(new UserValidator(), repo, fakeNotifier);

        boolean threw = false;
        try {
            service.register("invalid-email", "Secret@123");
        } catch (IllegalArgumentException expected) {
            threw = true;
        }
        if (!threw) {
            throw new AssertionError("Expected IllegalArgumentException for invalid email");
        }
        if (!fakeNotifier.getSentNotifications().isEmpty()) {
            throw new AssertionError("Expected no notifications on validation failure");
        }
    }
}
