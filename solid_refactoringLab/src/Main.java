import task1_srp.UserService;
import task2_ocp.ExpressShipping;
import task2_ocp.SameDayShipping;
import task2_ocp.ShippingCostCalculator;
import task2_ocp.StandardShipping;
import task3_lsp_isp.Bird;
import task3_lsp_isp.Flyable;
import task3_lsp_isp.MultiFunctionPrinter;
import task3_lsp_isp.Penguin;
import task3_lsp_isp.Printer;
import task3_lsp_isp.SimplePrinter;
import task3_lsp_isp.Sparrow;
import task4_dip.EmailNotifier;
import task4_dip.InMemoryUserRepository;
import task4_dip.SmsNotifier;
import task4_dip.UserServiceDipTest;
import task4_dip.UserValidator;

import java.util.List;

/**
 * Runner verifying all four SOLID Refactoring Lab tasks.
 */
public class Main {

    public static void main(String[] args) {
        System.out.println("=== Task 1: SRP ===");
        UserService srpUserService = new UserService();
        srpUserService.register("rahul@hcl.com", "Rahul@123");

        System.out.println("\n=== Task 2: OCP ===");
        ShippingCostCalculator calculator = new ShippingCostCalculator();
        double standard = calculator.calculate(new StandardShipping(), 5.0);
        double express = calculator.calculate(new ExpressShipping(), 5.0);
        double sameDay = calculator.calculate(new SameDayShipping(), 5.0);
        System.out.println("Standard (5kg): " + standard);
        System.out.println("Express (5kg): " + express);
        System.out.println("SameDay (5kg): " + sameDay);

        System.out.println("\n=== Task 3: LSP + ISP ===");
        List<Bird> birds = List.of(new Sparrow(), new Penguin());
        birds.forEach(Bird::eat);
        Flyable flyer = new Sparrow();
        flyer.fly();
        new Penguin().swim();

        Printer simplePrinter = new SimplePrinter();
        simplePrinter.print("Payslip.pdf");
        MultiFunctionPrinter mfp = new MultiFunctionPrinter();
        mfp.print("OfferLetter.pdf");
        mfp.scan("IDCard.png");
        mfp.fax("Contract.pdf");

        System.out.println("\n=== Task 4: DIP ===");
        task4_dip.UserService emailFlow = new task4_dip.UserService(
                new UserValidator(), new InMemoryUserRepository(), new EmailNotifier());
        emailFlow.register("neha@hcl.com", "Neha@123");

        task4_dip.UserService smsFlow = new task4_dip.UserService(
                new UserValidator(), new InMemoryUserRepository(), new SmsNotifier());
        smsFlow.register("amit@hcl.com", "Amit@123");

        UserServiceDipTest.runTests();
        System.out.println("\nAll SOLID Refactoring Lab tasks verified successfully.");
    }
}
