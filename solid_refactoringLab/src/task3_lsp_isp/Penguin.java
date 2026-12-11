package task3_lsp_isp;

/**
 * Penguin only implements Bird (not Flyable), so it never throws UnsupportedOperationException (LSP).
 */
public class Penguin implements Bird {

    @Override
    public void eat() {
        System.out.println("Penguin is eating fish");
    }

    public void swim() {
        System.out.println("Penguin is swimming");
    }
}
