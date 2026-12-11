package task4_dip;

import java.util.Objects;

/**
 * High-level coordinator injecting Notifier and UserRepository via constructor (DIP).
 */
public class UserService {

    private final UserValidator validator;
    private final UserRepository repository;
    private final Notifier notifier;

    public UserService(UserValidator validator, UserRepository repository, Notifier notifier) {
        this.validator = Objects.requireNonNull(validator, "validator must not be null");
        this.repository = Objects.requireNonNull(repository, "repository must not be null");
        this.notifier = Objects.requireNonNull(notifier, "notifier must not be null");
    }

    public void register(String email, String password) {
        validator.validate(email, password);
        repository.save(email, password);
        notifier.notifyUser(email, "Welcome! Registration successful.");
    }
}
