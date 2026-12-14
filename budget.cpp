
#include "budget.h"
#include "common.h"

#include <iostream>

void budgetMenu() {
    std::cout << "\n===== BUDGET & SAVINGS MANAGEMENT =====\n";
    int income = readInteger("Enter Monthly Income: ");
    if (std::cin.eof()) return;
    int budget = readInteger("Enter Monthly Budget: ");
    if (std::cin.eof()) return;
    int expenses = readInteger("Enter Total Expenses: ");
    if (std::cin.eof()) return;

    if (income < 0 || budget < 0 || expenses < 0) {
        std::cout << "\nInvalid Amount!\n";
        return;
    }

    int remainingBudget = budget - expenses;
    int savings = income - expenses;
    bool inMenu = true;
    while (inMenu) {
        std::cout << "\n===== BUDGET MENU =====\n";
        std::cout << "1. View Monthly Budget\n";
        std::cout << "2. View Remaining Budget\n";
        std::cout << "3. View Total Savings\n";
        std::cout << "4. Budget Status\n";
        std::cout << "5. Back to Main Menu\n";

        int choice = readInteger("Enter Your Choice: ");
        if (std::cin.eof()) return;

        switch (choice) {
            case 1:
                std::cout << "\nMonthly Income: Rs. " << income << '\n';
                std::cout << "Monthly Budget: Rs. " << budget << '\n';
                std::cout << "Total Expenses: Rs. " << expenses << '\n';
                break;
            case 2:
                if (remainingBudget >= 0)
                    std::cout << "\nRemaining Budget: Rs. " << remainingBudget << '\n';
                else
                    std::cout << "\nBudget Exceeded By: Rs. " << -remainingBudget << '\n';
                break;
            case 3:
                if (savings >= 0)
                    std::cout << "\nTotal Savings: Rs. " << savings << '\n';
                else
                    std::cout << "\nYou have a deficit of Rs. " << -savings << '\n';
                break;
            case 4:
                if (expenses > budget)
                    std::cout << "\nWarning! Budget Exceeded!\n";
                else
                    std::cout << "\nYou are within your budget!\n";
                break;
            case 5:
                inMenu = false;
                break;
            default:
                std::cout << "Please choose a number from 1 to 5.\n";
        }
    }
}

