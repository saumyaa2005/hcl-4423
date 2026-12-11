package task1_srp;

/**
 * Coordinates the user registration workflow without owning validation,
 * persistence, or email-sending logic directly (SRP).
 */
public class UserService {

    private final UserValidator validator;
    private final UserRepository repository;
    private final Notifier notifier;

    public UserService() {
        this(new UserValidator(), new UserRepository(), new Notifier());
    }

    public UserService(UserValidator validator, UserRepository repository, Notifier notifier) {
        this.validator = validator;
        this.repository = repository;
        this.notifier = notifier;
    }

    public void register(String email, String password) {
        validator.validate(email, password);
        repository.save(email, password);
        notifier.sendWelcome(email);
    }
}
