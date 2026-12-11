# SOLID Refactoring Lab (Part A)

## Task Summary (Principle Applied per Task)

- **Task 1 (`src/task1_srp`):** Applied the **Single Responsibility Principle (SRP)** by splitting `UserService` into focused `UserValidator`, `UserRepository`, `Notifier`, and a coordinating `UserService`.
- **Task 2 (`src/task2_ocp`):** Applied the **Open/Closed Principle (OCP)** by replacing shipping-cost `if/else` branching with the `ShippingStrategy` interface (`StandardShipping`, `ExpressShipping`, `SameDayShipping`).
- **Task 3 (`src/task3_lsp_isp`):** Applied the **Liskov Substitution Principle (LSP)** and **Interface Segregation Principle (ISP)** by separating `Flyable` from `Bird` (`Sparrow`, `Penguin`) and splitting `Machine` into `Printer`, `Scanner`, and `Fax` (`SimplePrinter`, `MultiFunctionPrinter`).
- **Task 4 (`src/task4_dip`):** Applied the **Dependency Inversion Principle (DIP)** by injecting `Notifier` and `UserRepository` abstractions into `UserService` via constructor and verifying behavior with `FakeNotifier` in `UserServiceDipTest`.

## Compile & Run

```bash
cd /Users/saumya/Desktop/hcl_training/solid_refactoringLab
mkdir -p out
javac -d out $(find src -name "*.java")
java -cp out Main
```
