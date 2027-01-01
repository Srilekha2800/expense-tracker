
// EDIT FEATURE: Stores the ID of the transaction currently being edited.
// If null, the form will add a new transaction.
let editingTransactionId = null;

document.addEventListener("DOMContentLoaded", function() {
    
    loadExpenseCategories();

    loadQuickCategoryFilters();

    loadTransactions();

    handleTransactionMenu();
});


// ===============================
// 1.Select Required HTML Elements
// ===============================

const openExpenseButton = document.getElementById("openAddExpense");
const openIncomeButton = document.getElementById("openAddIncome");

const addExpenseModal = document.getElementById("addExpenseModal");
const addIncomeModal = document.getElementById("addIncomeModal");

const addExpenseForm = document.getElementById("expense-transaction-form");
const addIncomeForm = document.getElementById("income-transaction-form");

const transactionsTableBody = document.getElementById("transactionsTableBody");


// ==========================================
// 2. MODAL OPENING AND CLOSING
// ==========================================

// Opening of expense and income modals

openExpenseButton.addEventListener("click", () => {

    // EDIT FEATURE: Reset editing ID when adding a new expense.
    editingTransactionId = null;

    addExpenseForm.reset();

    addExpenseModal.classList.add("active");
});


openIncomeButton.addEventListener("click", () => {

    // EDIT FEATURE: Reset editing ID when adding a new income.
    editingTransactionId = null;

    addIncomeForm.reset();

    addIncomeModal.classList.add("active");
});


// Closing of expense and income modals

const closeTransactionModals = document.querySelectorAll("[data-close]");

closeTransactionModals.forEach(function (button) {
    button.addEventListener("click", function() { 

        const modalId = button.getAttribute("data-close");
        const modal = document.getElementById(modalId);

        if (modal) {
            modal.classList.remove("active");

            // EDIT FEATURE: Clear editing ID when closing a modal.
            editingTransactionId = null;
        }

    });
});


// ====================================
// Handling add expense form submission
// ====================================

addExpenseForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const expenseTitleInput = document.getElementById("expense-title");
    const expenseCategoryInput = document.getElementById("expense-category");
    const expenseAmountInput = document.getElementById("expense-amount");
    const expensePaymentInput = document.getElementById("expense-payment");
    const expenseDateInput = document.getElementById("expense-date");

    const expenseTitle = expenseTitleInput.value.trim();
    const expenseCategory = expenseCategoryInput.value;
    const expenseAmount = Number(expenseAmountInput.value);
    const expensePayment = expensePaymentInput.value;
    const expenseDate = expenseDateInput.value;
    
    // Validate expense title

    if (expenseTitle === "") {

        alert("Please enter an expense title");
        expenseTitleInput.focus();
        return;

    }

    // validate expense category name

    if(expenseCategory === "") {
        alert("Please select a category.");
        expenseCategoryInput.focus();
        return;
    }

    // Validate the expense amount 

    if(!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
        alert("Please enter the valid amount");
        expenseAmountInput.focus();
        return;
    }

    // Validate the expense payment

    if (!expensePayment) {
        alert("Please select a payment method");
        return;
    }

    // Validate the expense date

    if (!expenseDate) {
        alert("Please select a transaction date");
        return;
    }

    const today = new Date();

    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (expenseDate > localToday) {
        alert("Future dates are not allowed");
        expenseDateInput.focus();
        return;
    }

    // Retrieve current user session

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        alert("Please login before adding a category");
        return;

    }

    const categories = ExpenseStorage.getCategories();

    const selectedCategory = categories.find(category =>
        category.id === expenseCategory &&
        category.userId === currentSession.userId &&
        category.isActive !== false
    );

    if (!selectedCategory) {
        alert("Please select a valid category");
        expenseCategoryInput.focus();
        return;
    }


    // EDIT FEATURE: Retrieve existing transactions.
    const existingTransactions = ExpenseStorage.getTransactions();


    // EDIT FEATURE: Check whether an existing expense is being edited.
    if (editingTransactionId) {

        const expenseToEdit = existingTransactions.find(transaction =>
            transaction.id === editingTransactionId &&
            transaction.userId === currentSession.userId &&
            transaction.type === "EXPENSE"
        );

        if (!expenseToEdit) {
            alert("Expense transaction not found.");
            return;
        }

        // Update the existing expense details.
        expenseToEdit.title = expenseTitle;
        expenseToEdit.categoryId = selectedCategory.id;
        expenseToEdit.amount = expenseAmount;
        expenseToEdit.paymentMethod = expensePayment;
        expenseToEdit.date = expenseDate;

        ExpenseStorage.saveTransactions(existingTransactions);

        addExpenseForm.reset();

        addExpenseModal.classList.remove("active");

        editingTransactionId = null;

        alert("Expense updated successfully!");

        loadTransactions();

        return;
    }


    // Create expense object

    const newExpense = {
        id: crypto.randomUUID(),
        userId: currentSession.userId,
        type: "EXPENSE",
        title: expenseTitle,
        categoryId: selectedCategory.id,
        amount: expenseAmount,
        paymentMethod: expensePayment,
        date: expenseDate,
        createdAt: new Date().toISOString()
    };

    // Retrieve existing categories

    existingTransactions.push(newExpense);

    ExpenseStorage.saveTransactions(existingTransactions);

    addExpenseForm.reset();

    addExpenseModal.classList.remove("active");

    alert("Expense added successfully");

    loadTransactions();

});


// ====================================
// Handling add income form submission
// ====================================

addIncomeForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {
        alert("Please login first.");
        return;
    }

    const incomeTitle = document.getElementById("income-title").value.trim();

    const incomeSource = document.getElementById("income-source").value;

    const incomeAmount = Number(document.getElementById("income-amount").value);

    const incomePayment = document.getElementById("income-payment").value;

    const incomeDate = document.getElementById("income-date").value;

    if (!incomeTitle || !incomeSource || !incomePayment || !incomeDate) {
        alert("Please fill in all fields.");
        return;
    }

    if (!Number.isFinite(incomeAmount) || incomeAmount <= 0) {
        alert("Please enter a valid amount greater than zero.");
        return;
    }

    const today = new Date();

    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (incomeDate > localToday) {
        alert("Future dates are not allowed.");
        return;
    }


    // EDIT FEATURE: Retrieve existing transactions.
    const existingTransactions = ExpenseStorage.getTransactions();


    // EDIT FEATURE: Check whether an existing income is being edited.
    if (editingTransactionId) {

        const incomeToEdit = existingTransactions.find(transaction =>
            transaction.id === editingTransactionId &&
            transaction.userId === currentSession.userId &&
            transaction.type === "INCOME"
        );

        if (!incomeToEdit) {
            alert("Income transaction not found.");
            return;
        }

        // Update the existing income details.
        incomeToEdit.title = incomeTitle;
        incomeToEdit.incomeSource = incomeSource;
        incomeToEdit.amount = incomeAmount;
        incomeToEdit.receivedThrough = incomePayment;
        incomeToEdit.date = incomeDate;

        ExpenseStorage.saveTransactions(existingTransactions);

        addIncomeForm.reset();

        addIncomeModal.classList.remove("active");

        editingTransactionId = null;

        alert("Income updated successfully!");

        loadTransactions();

        return;
    }


    const newIncome = {

        id: crypto.randomUUID(),

        userId: currentSession.userId,

        type: "INCOME",

        title: incomeTitle,

        incomeSource: incomeSource,

        amount: incomeAmount,

        receivedThrough: incomePayment,

        date: incomeDate,

        createdAt: new Date().toISOString()
    };

    existingTransactions.push(newIncome);

    ExpenseStorage.saveTransactions(existingTransactions);

    addIncomeForm.reset();

    addIncomeModal.classList.remove("active");

    alert("Income added successfully!");

    loadTransactions();
});


// ====================================
// 3. TRANSACTION THREE-DOT MENU
// ====================================

function handleTransactionMenu() {

    transactionsTableBody.addEventListener("click", function(event) {

        const menuButton = event.target.closest(".action-menu-button");

        if (menuButton) {

            const currentMenu = menuButton.nextElementSibling;

            const isAlreadyOpen = currentMenu.classList.contains("active");

            // Close all open menus
            document.querySelectorAll(".action-menu").forEach(menu => {
                menu.classList.remove("active");
            });

            document.querySelectorAll(".action-menu-button").forEach(button => {
                button.setAttribute("aria-expanded", "false");
            });

            // Toggle the selected menu
            if (!isAlreadyOpen) {
                currentMenu.classList.add("active");
                menuButton.setAttribute("aria-expanded", "true");
            }

            return;
        }


        // EDIT FEATURE: Handle Edit button click.
        const editButton = event.target.closest(".edit-action");

        if (editButton) {

            const transactionId = editButton.dataset.id;

            // Close the menu.
            document.querySelectorAll(".action-menu").forEach(menu => {
                menu.classList.remove("active");
            });

            editTransaction(transactionId);

            return;
        }


        const deleteButton = event.target.closest(".delete-action");

        if (deleteButton) {

            const transactionId = deleteButton.dataset.id;

            deleteTransaction(transactionId);

            return;
        }


        // Close menus when clicking elsewhere inside the table
        if (!event.target.closest(".action-menu")) {

            document.querySelectorAll(".action-menu").forEach(menu => {
                menu.classList.remove("active");
            });

            document.querySelectorAll(".action-menu-button").forEach(button => {
                button.setAttribute("aria-expanded", "false");
            });
        }
    });
}


// ====================================
// EDIT FEATURE: EDIT TRANSACTION
// ====================================

function editTransaction(transactionId) {

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {
        alert("Please login first.");
        return;
    }

    // Retrieve all existing transactions.
    const transactions = ExpenseStorage.getTransactions();

    // Find the selected transaction belonging to the current user.
    const selectedTransaction = transactions.find(transaction =>
        transaction.id === transactionId &&
        transaction.userId === currentSession.userId
    );

    if (!selectedTransaction) {
        alert("Transaction not found.");
        return;
    }

    // Store the ID of the transaction being edited.
    editingTransactionId = transactionId;


    // Check whether the selected transaction is an expense.
    if (selectedTransaction.type === "EXPENSE") {

        // Load the current user's categories into the dropdown.
        loadExpenseCategories();

        // Fill the expense form with existing transaction details.
        document.getElementById("expense-title").value = selectedTransaction.title;

        document.getElementById("expense-category").value = selectedTransaction.categoryId;

        document.getElementById("expense-amount").value = selectedTransaction.amount;

        document.getElementById("expense-payment").value = selectedTransaction.paymentMethod;

        document.getElementById("expense-date").value = selectedTransaction.date;

        // Open the expense modal.
        addIncomeModal.classList.remove("active");

        addExpenseModal.classList.add("active");
    }


    // Check whether the selected transaction is an income.
    else if (selectedTransaction.type === "INCOME") {

        // Fill the income form with existing transaction details.
        document.getElementById("income-title").value = selectedTransaction.title;

        document.getElementById("income-source").value = selectedTransaction.incomeSource;

        document.getElementById("income-amount").value = selectedTransaction.amount;

        document.getElementById("income-payment").value = selectedTransaction.receivedThrough;

        document.getElementById("income-date").value = selectedTransaction.date;

        // Open the income modal.
        addExpenseModal.classList.remove("active");

        addIncomeModal.classList.add("active");
    }

}


// ====================================
// 4. DELETE TRANSACTION
// ====================================

function deleteTransaction(transactionId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) {
        return;
    }

    const transactions = ExpenseStorage.getTransactions();

    const updatedTransactions = transactions.filter(transaction =>
        transaction.id !== transactionId
    );

    ExpenseStorage.saveTransactions(updatedTransactions);

    loadTransactions();

    alert("Transaction deleted successfully!");
}


// ====================================
// 5. LOAD EXPENSE CATEGORIES
// ====================================

function loadExpenseCategories() {

    const currentSession = ExpenseStorage.getSession();
    const categorySelect = document.getElementById("expense-category");

    categorySelect.innerHTML = `
        <option value="">Select Category</option>
    `;

    if (!currentSession) {
        return;
    }

    const categories = ExpenseStorage.getCategories();

    const userCategories = categories.filter(category =>
        category.userId === currentSession.userId &&
        category.isActive !== false
    );

    userCategories.forEach(category => {

        const option = document.createElement("option");

        // Store category ID as the option value.
        option.value = category.id;

        // Display category name to the user.
        option.textContent = `${category.icon || ""} ${category.name}`;

        categorySelect.appendChild(option);
    });
}


// ====================================
// 6. LOAD TRANSACTIONS
// ====================================

function loadTransactions() {

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {
        transactionsTableBody.innerHTML = `
            <tr>
                <td colspan="7">Please login to view transactions.</td>
            </tr>
        `;
        return;
    }

    const transactions = ExpenseStorage.getTransactions();

    const userTransactions = transactions.filter(transaction =>
        transaction.userId === currentSession.userId
    );

    // Pass the current user's transactions to the filtering function.
    filterTransactions(userTransactions);
}

// ===================================
// Search and Filter Transactions
// ===================================

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const transactionFilter = document.querySelector(".select-transactions");
const paymentFilter = document.querySelector(".select-payments");

const quickCategoryFilters = document.getElementById("quickCategoryFilters");

let selectedCategoryId = "all";
function filterTransactions(userTransactions) {

    const searchText = searchInput.value.trim().toLowerCase();

    const selectedType = transactionFilter.value;

    const selectedPayment = paymentFilter.value;

    const categories = ExpenseStorage.getCategories();

    const filteredTransactions = userTransactions.filter(function(transaction) {

        // Find the category associated with this transaction.
        const category = categories.find(category =>
            category.id === transaction.categoryId &&
            category.userId === transaction.userId
        );

        // Get category name for expenses or source for income.
        const categoryOrSource = transaction.type === "EXPENSE"
            ? (category ? category.name : "")
            : (transaction.incomeSource || "");

        // Search by title, category/source or amount.
        const matchesSearch =
            (transaction.title || "").toLowerCase().includes(searchText) ||
            categoryOrSource.toLowerCase().includes(searchText) ||
            String(transaction.amount).includes(searchText);

        // Filter by transaction type.
        const matchesType =
            selectedType === "All" ||
            transaction.type === selectedType.toUpperCase();

        // Get the correct payment method.
        const paymentMethod = transaction.type === "EXPENSE"
            ? transaction.paymentMethod
            : transaction.receivedThrough;

        // Filter by payment method.
        const matchesPayment =
            selectedPayment === "All" ||
            paymentMethod === selectedPayment;

        // Filter by expense category.
        const matchesCategory =
            selectedCategoryId === "all" ||
            (transaction.type === "EXPENSE" &&
             transaction.categoryId === selectedCategoryId);

        // A transaction must satisfy every condition.
        return matchesSearch &&
               matchesType &&
               matchesPayment &&
               matchesCategory;

    });

    // Display the final filtered transactions.
    renderTransactions(filteredTransactions);

}

function loadQuickCategoryFilters() {

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {
        return;
    }

    const categories = ExpenseStorage.getCategories();

    const userCategories = categories.filter(category =>
        category.userId === currentSession.userId &&
        category.isActive !== false
    );

    // Clear previous buttons.
    quickCategoryFilters.innerHTML = "<span>Quick:</span>";

    // Create the All button.
    const allButton = document.createElement("button");

    allButton.type = "button";
    allButton.textContent = "All";
    allButton.dataset.categoryId = "all";
    allButton.classList.add("active");

    quickCategoryFilters.appendChild(allButton);

    // Create a button for each category.
    userCategories.forEach(category => {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = category.name;
        button.dataset.categoryId = category.id;

        quickCategoryFilters.appendChild(button);

    });

    selectedCategoryId = "all";
}

// Search button
searchButton.addEventListener("click", function() {
    loadTransactions();
});

// Transaction type filter
transactionFilter.addEventListener("change", function() {
    loadTransactions();
});

// Payment filter
paymentFilter.addEventListener("change", function() {
    loadTransactions();
});

// Quick category filters
quickCategoryFilters.addEventListener("click", function(event) {

    const categoryButton = event.target.closest("button");

    if (!categoryButton) {
        return;
    }

    selectedCategoryId = categoryButton.dataset.categoryId;

    // Update the active button.
    quickCategoryFilters.querySelectorAll("button").forEach(button => {
        button.classList.remove("active");
    });

    categoryButton.classList.add("active");

    loadTransactions();

});

function renderTransactions(filteredTransactions) {

    const currentSession = ExpenseStorage.getSession();

    const categories = ExpenseStorage.getCategories();

    transactionsTableBody.innerHTML = "";

    // Display an empty message when no matching transactions exist.
    if (filteredTransactions.length === 0) {

        transactionsTableBody.innerHTML = `
            <tr>
                <td colspan="7">No transactions found.</td>
            </tr>
        `;

        return;
    }

    filteredTransactions.forEach(transaction => {

        const row = document.createElement("tr");

        const category = categories.find(category =>
            category.id === transaction.categoryId &&
            category.userId === currentSession.userId
        );

        const categoryOrSource = transaction.type === "EXPENSE"
            ? (category ? category.name : "Category unavailable")
            : transaction.incomeSource;

        const formattedAmount = Number(transaction.amount).toLocaleString(
            "en-IN",
            {
                style: "currency",
                currency: "INR"
            }
        );

        const amountDisplay = transaction.type === "EXPENSE"
            ? `- ${formattedAmount}`
            : `+ ${formattedAmount}`;

        row.innerHTML = `
            <td>${transaction.title}</td>
            <td>${categoryOrSource || "Other"}</td>
            <td>${transaction.date}</td>
            <td>${transaction.type}</td>
            <td>${transaction.paymentMethod || transaction.receivedThrough || "-"}</td>
            <td>${amountDisplay}</td>

            <td class="expense-actions">

                <div class="action-menu-wrapper">

                    <button
                        type="button"
                        class="action-menu-button"
                        data-transaction-id="${transaction.id}"
                        aria-label="Transaction actions"
                        aria-expanded="false">
                        ⋮
                    </button>

                    <div class="action-menu">

                        <button
                            type="button"
                            class="edit-action"
                            data-id="${transaction.id}">
                            Edit
                        </button>

                        <button
                            type="button"
                            class="delete-action"
                            data-id="${transaction.id}">
                            Delete
                        </button>

                    </div>

                </div>

            </td>
        `;

        transactionsTableBody.appendChild(row);

    });
}