
#include "expense.h"
#include "common.h"

#include <iostream>

namespace {
int amount[100];
int category[100];
int count = 0;
int total = 0;

const char* categoryName(int categoryNumber) {
    switch (categoryNumber) {
        case 1: return "Food";
        case 2: return "Transport";
        case 3: return "Shopping";
        default: return "Other";
    }
}
}

void expenseMenu() {
    bool inMenu = true;
    while (inMenu) {
        std::cout << "\n===== EXPENSE MANAGEMENT =====\n";
        std::cout << "1. Add Expense\n";
        std::cout << "2. View Total Expenses\n";
        std::cout << "3. Expense History\n";
        std::cout << "4. Back to Main Menu\n";

        int choice = readInteger("Enter your choice: ");
        if (std::cin.eof()) {
            return;
        }

        switch (choice) {
            case 1: {
                if (count >= 100) {
                    std::cout << "Expense limit reached!\n";
                    break;
                }
                int expenseAmount = readInteger("Enter expense amount: ");
                if (std::cin.eof()) return;
                if (expenseAmount <= 0) {
                    std::cout << "Invalid Amount!\n";
                    break;
                }
                std::cout << "\nSelect Category:\n";
                std::cout << "1. Food\n2. Transport\n3. Shopping\n4. Other\n";
                int expenseCategory = readInteger("Enter category: ");
                if (std::cin.eof()) return;
                if (expenseCategory < 1 || expenseCategory > 4) {
                    std::cout << "Invalid Category!\n";
                    break;
                }
                amount[count] = expenseAmount;
                category[count] = expenseCategory;
                ++count;
                total += expenseAmount;
                std::cout << "\nExpense Added Successfully!\n";
                break;
            }
            case 2:
                std::cout << "\n===== TOTAL EXPENSES =====\n";
                std::cout << "Total Expenses: " << total << '\n';
                break;
            case 3:
                std::cout << "\n===== EXPENSE HISTORY =====\n";
                if (count == 0) {
                    std::cout << "No Expenses Recorded!\n";
                } else {
                    for (int i = 0; i < count; ++i) {
                        std::cout << "\nExpense " << i + 1 << '\n';
                        std::cout << "Amount: " << amount[i] << '\n';
                        std::cout << "Category: " << categoryName(category[i]) << '\n';
                    }
                }
                break;
            case 4:
                inMenu = false;
                break;
            default:
                std::cout << "Please choose a number from 1 to 4.\n";
        }
    }
}

