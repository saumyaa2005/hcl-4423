package task3_lsp_isp;

/**
 * Sparrow can both eat and fly without violating Bird or Flyable contracts (LSP).
 */
public class Sparrow implements Bird, Flyable {

    @Override
    public void eat() {
        System.out.println("Sparrow is eating seeds");
    }

    @Override
    public void fly() {
        System.out.println("Sparrow is flying");
    }
}
