package task3_lsp_isp;

/**
 * MultiFunctionPrinter composes Printer, Scanner, and Fax interfaces cleanly (ISP).
 */
public class MultiFunctionPrinter implements Printer, Scanner, Fax {

    @Override
    public void print(String document) {
        System.out.println("MFP printing: " + document);
    }

    @Override
    public void scan(String document) {
        System.out.println("MFP scanning: " + document);
    }

    @Override
    public void fax(String document) {
        System.out.println("MFP faxing: " + document);
    }
}
