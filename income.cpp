#include "income.h"
#include "common.h"

#include <iostream>
#include <fstream>
#include <sstream>
#include <iomanip>
#include <string>
#include <vector>

namespace {

const char* INCOME_FILE = "income.txt";

struct IncomeRecord {
    int id;
    std::string username;
    std::string source;
    double amount;
};

// Loads all valid income records from the file.
std::vector<IncomeRecord> loadIncomeRecords() {
    std::vector<IncomeRecord> records;
    std::ifstream file(INCOME_FILE);
    std::string line;

    while (std::getline(file, line)) {
        std::stringstream row(line);
        std::string idText, username, source, amountText;
        IncomeRecord record;

        if (std::getline(row, idText, '|') &&
            std::getline(row, username, '|') &&
            std::getline(row, source, '|') &&
            std::getline(row, amountText)) {
            std::stringstream idStream(idText);
            std::stringstream amountStream(amountText);
            if ((idStream >> record.id) && (amountStream >> record.amount)) {
                record.username = username;
                record.source = source;
                records.push_back(record);
            }
        }
    }
    return records;
}

// Returns the next available record ID.
int nextIncomeId(const std::vector<IncomeRecord>& records) {
    int highestId = 0;
    for (std::size_t i = 0; i < records.size(); ++i) {
        if (records[i].id > highestId) {
            highestId = records[i].id;
        }
    }
    return highestId + 1;
}

void addIncome() {
    std::string source;
    std::string amountText;
    double amount = 0.0;

    std::cout << "\n--- Add Income ---\n";
    std::cout << "Income source (e.g. Salary, Freelancing): ";
    std::getline(std::cin, source);

    if (source.empty() || source.find('|') != std::string::npos) {
        std::cout << "Invalid source. Please enter a non-empty name without '|'.\n";
        return;
    }

    std::cout << "Amount (Rs.): ";
    std::getline(std::cin, amountText);
    std::stringstream amountStream(amountText);
    char extraCharacter;
    if (!(amountStream >> amount) || (amountStream >> extraCharacter) || amount <= 0) {
        std::cout << "Invalid amount. Enter a number greater than zero.\n";
        return;
    }

    std::vector<IncomeRecord> records = loadIncomeRecords();
    int id = nextIncomeId(records);

    std::ofstream file(INCOME_FILE, std::ios::app);
    if (!file.is_open()) {
        std::cout << "Error: Could not open income.txt for saving.\n";
        return;
    }

    file << id << '|' << currentUser << '|' << source << '|'
         << std::fixed << std::setprecision(2) << amount << '\n';
    if (!file) {
        std::cout << "Error: Income could not be saved.\n";
        return;
    }

    std::cout << "Income added successfully. Record ID: " << id << "\n";
}

void viewIncome() {
    std::vector<IncomeRecord> records = loadIncomeRecords();
    bool found = false;

    std::cout << "\n--- Your Income Records ---\n";
    std::cout << std::left << std::setw(8) << "ID"
              << std::setw(25) << "Source" << "Amount (Rs.)\n";
    std::cout << "------------------------------------------------\n";

    for (std::size_t i = 0; i < records.size(); ++i) {
        if (records[i].username == currentUser) {
            found = true;
            std::cout << std::left << std::setw(8) << records[i].id
                      << std::setw(25) << records[i].source
                      << std::fixed << std::setprecision(2)
                      << records[i].amount << '\n';
        }
    }

    if (!found) {
        std::cout << "No income records found.\n";
    }
}

void showTotalIncome() {
    std::vector<IncomeRecord> records = loadIncomeRecords();
    double total = 0.0;
    for (std::size_t i = 0; i < records.size(); ++i) {
        if (records[i].username == currentUser) {
            total += records[i].amount;
        }
    }

    std::cout << "\nTotal Income: Rs. "
              << std::fixed << std::setprecision(2) << total << '\n';
}

void deleteIncome() {
    int targetId = readInteger("Enter the income record ID to delete: ");
    if (std::cin.eof()) {
        return;
    }

    std::vector<IncomeRecord> records = loadIncomeRecords();
    bool found = false;
    for (std::size_t i = 0; i < records.size(); ++i) {
        if (records[i].id == targetId && records[i].username == currentUser) {
            found = true;
            break;
        }
    }

    if (!found) {
        std::cout << "Income record not found.\n";
        return;
    }

    std::ofstream file(INCOME_FILE, std::ios::trunc);
    if (!file.is_open()) {
        std::cout << "Error: Could not update income.txt.\n";
        return;
    }

    for (std::size_t i = 0; i < records.size(); ++i) {
        if (!(records[i].id == targetId && records[i].username == currentUser)) {
            file << records[i].id << '|' << records[i].username << '|'
                 << records[i].source << '|' << std::fixed
                 << std::setprecision(2) << records[i].amount << '\n';
        }
    }

    if (file) {
        std::cout << "Income record deleted successfully.\n";
    } else {
        std::cout << "Error: Could not finish updating income.txt.\n";
    }
}

} // namespace

// Main menu for the signed-in user's income management.
void incomeMenu() {
    if (currentUser.empty()) {
        std::cout << "Please log in first.\n";
        return;
    }

    bool inMenu = true;
    while (inMenu) {
        std::cout << "\n--- Income Management ---\n";
        std::cout << "1. Add Income\n";
        std::cout << "2. View All Income\n";
        std::cout << "3. View Total Income\n";
        std::cout << "4. Delete Income Record\n";
        std::cout << "5. Back to Main Menu\n";

        int choice = readInteger("Choose an option: ");
        if (std::cin.eof()) {
            return;
        }

        switch (choice) {
            case 1: addIncome(); break;
            case 2: viewIncome(); break;
            case 3: showTotalIncome(); break;
            case 4: deleteIncome(); break;
            case 5: inMenu = false; break;
            default: std::cout << "Please choose a number from 1 to 5.\n";
        }
    }
}
