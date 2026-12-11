package task4_dip;

/**
 * Persistence abstraction for user registration (DIP).
 */
public interface UserRepository {

    void save(String email, String password);
}
