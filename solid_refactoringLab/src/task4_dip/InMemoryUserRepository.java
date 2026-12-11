package task4_dip;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * In-memory UserRepository implementation for testing and demos.
 */
public class InMemoryUserRepository implements UserRepository {

    private final Map<String, String> storage = new LinkedHashMap<>();

    @Override
    public void save(String email, String password) {
        storage.put(email, password);
        System.out.println("Saved user in repository: " + email);
    }

    public boolean exists(String email) {
        return storage.containsKey(email);
    }

    public Map<String, String> getAll() {
        return Collections.unmodifiableMap(storage);
    }
}
