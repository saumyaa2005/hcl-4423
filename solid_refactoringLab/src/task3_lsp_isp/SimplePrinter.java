package task3_lsp_isp;

/**
 * SimplePrinter implements only Printer, avoiding forced empty/throwing scan and fax methods (ISP).
 */
public class SimplePrinter implements Printer {

    @Override
    public void print(String document) {
        System.out.println("Printing document: " + document);
    }
}
