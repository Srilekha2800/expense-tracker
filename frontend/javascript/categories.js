
// 1. CATEGORY ACTION MENU FUNCTIONALITY


document.querySelectorAll(".category-menu-button").forEach((button) => {

    button.addEventListener("click", (event) => {

        event.stopPropagation();

        const currentMenu = button
            .closest(".category-menu-wrapper")
            .querySelector(".category-action-menu");

        const shouldOpen = currentMenu.hidden;

        // Close all category menus first
        document.querySelectorAll(".category-action-menu").forEach((menu) => {
            menu.hidden = true;
        });

        // Toggle the clicked menu
        currentMenu.hidden = !shouldOpen;

    });

});


// Close menus when clicking elsewhere
document.addEventListener("click", () => {

    document.querySelectorAll(".category-action-menu").forEach((menu) => {
        menu.hidden = true;
    });

});


// 2. ADD CATEGORY - DOM ELEMENT SELECTION

const openAddCategoryButton =
    document.getElementById("openAddCategory");

const addCategoryModal =
    document.getElementById("addCategoryModal");

const addCategoryForm =
    document.getElementById("addCategoryForm");

const categoryNameInput =
    document.getElementById("newCategoryName");

const categoryBudgetInput =
    document.getElementById("newCategoryBudget");

const categoryColorInput =
    document.getElementById("newCategoryColor");

const categoryGrid =
    document.getElementById("categoryGrid");



// 3. OPEN ADD CATEGORY MODAL

openAddCategoryButton.addEventListener("click", function () {

    addCategoryModal.hidden = false;

});


// 4. HANDLE ADD CATEGORY FORM SUBMISSION

addCategoryForm.addEventListener("submit", function(event) {

    // Prevent the browser's default form submission
    event.preventDefault();

    // STEP 1: READ FORM VALUES

    const categoryName = categoryNameInput.value.trim();

    const budgetValue = categoryBudgetInput.value;

    const categoryColor = categoryColorInput.value;

    const selectedCategoryIcon =
        document.querySelector('input[name="categoryIcon"]:checked');


    // STEP 2: VALIDATE CATEGORY NAME

    if (categoryName === "") {

        alert("Please enter a category name.");

        categoryNameInput.focus();

        return;
    }


    // STEP 3: VALIDATE OPTIONAL MONTHLY BUDGET

    let categoryBudget = null;

    if (budgetValue !== "") {

        categoryBudget = Number(budgetValue);

        if (!Number.isFinite(categoryBudget) || categoryBudget < 0) {

            alert("Please enter a valid, non-negative budget.");

            categoryBudgetInput.focus();

            return;
        }
    }


    // ----------------------------------------
    // STEP 4: VALIDATE CATEGORY ICON
    // ----------------------------------------

    if (!selectedCategoryIcon) {

        alert("Please select a category icon.");

        return;
    }

    const categoryIcon = selectedCategoryIcon.value;


    // ----------------------------------------
    // STEP 5: RETRIEVE CURRENT USER SESSION
    // ----------------------------------------

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        alert("Please log in before adding a category.");

        return;
    }


    // ----------------------------------------
    // STEP 6: RETRIEVE EXISTING CATEGORIES
    // ----------------------------------------

    const existingCategories = ExpenseStorage.getCategories();


    // ----------------------------------------
    // STEP 7: CHECK FOR DUPLICATE CATEGORY
    // ----------------------------------------

    const duplicateCategory = existingCategories.some(category =>

        category.userId === currentSession.userId &&
        category.name.toLowerCase() === categoryName.toLowerCase()

    );

    if (duplicateCategory) {

        alert("This category already exists.");

        categoryNameInput.focus();

        return;
    }


    // ----------------------------------------
    // STEP 8: CREATE CATEGORY OBJECT
    // ----------------------------------------

    const category = {

        id: crypto.randomUUID(),

        userId: currentSession.userId,

        name: categoryName,

        icon: categoryIcon,

        color: categoryColor,

        budget: categoryBudget,

        createdAt: new Date().toISOString()

    };


    // ----------------------------------------
    // STEP 9: ADD CATEGORY TO EXISTING ARRAY
    // ----------------------------------------

    existingCategories.push(category);


    // ----------------------------------------
    // STEP 10: SAVE CATEGORIES IN LOCAL STORAGE
    // ----------------------------------------

    ExpenseStorage.saveCategories(existingCategories);


    // ----------------------------------------
    // STEP 11: DISPLAY NEW CATEGORY
    // ----------------------------------------

    renderCategory(category);


    // ----------------------------------------
    // STEP 12: RESET FORM
    // ----------------------------------------

    addCategoryForm.reset();


    // ----------------------------------------
    // STEP 13: CLOSE ADD CATEGORY MODAL
    // ----------------------------------------

    addCategoryModal.hidden = true;


    // ----------------------------------------
    // STEP 14: DISPLAY SUCCESS MESSAGE
    // ----------------------------------------

    alert("Category added successfully!");

});


// ============================================
// 5. RENDER A CATEGORY CARD
// ============================================

function renderCategory(category) {

    // Create category card
    const categoryCard = document.createElement("article");

    categoryCard.className = "category-card";

    categoryCard.dataset.categoryId = category.id;

    categoryCard.dataset.category = category.name;

    categoryCard.dataset.userCreated = "true";


    // ----------------------------------------
    // CATEGORY HEADER
    // ----------------------------------------

    const categoryHeader = document.createElement("div");

    categoryHeader.className = "category-card-header";


    // Category identity container
    const categoryIdentity = document.createElement("div");

    categoryIdentity.className = "category-identity";


    // Category icon
    const icon = document.createElement("span");

    icon.className = "category-icon";

    icon.textContent = category.icon;

    icon.style.backgroundColor = category.color;


    // Category details
    const categoryDetails = document.createElement("div");


    // Category name
    const categoryTitle = document.createElement("h3");

    categoryTitle.textContent = category.name;


    // Transaction count
    const categoryDescription = document.createElement("p");

    categoryDescription.textContent = "0 transactions";


    // Arrange category details
    categoryDetails.append(categoryTitle, categoryDescription);

    categoryIdentity.append(icon, categoryDetails);

    categoryHeader.append(categoryIdentity);


    // ----------------------------------------
    // CATEGORY BUDGET
    // ----------------------------------------

    const categoryBudgetContainer = document.createElement("div");

    categoryBudgetContainer.className = "category-budget";


    // Budget heading
    const budgetHeading = document.createElement("div");

    budgetHeading.className = "budget-heading";


    // Budget label
    const budgetLabel = document.createElement("span");

    budgetLabel.textContent = "Monthly Budget";


    // Budget amount
    const budgetAmount = document.createElement("strong");

    budgetAmount.textContent = category.budget === null
        ? "Not set"
        : `₹${category.budget.toLocaleString("en-IN")}`;


    // Arrange budget elements
    budgetHeading.append(budgetLabel, budgetAmount);

    categoryBudgetContainer.append(budgetHeading);


    // ----------------------------------------
    // FINAL CATEGORY CARD
    // ----------------------------------------

    categoryCard.append(
        categoryHeader,
        categoryBudgetContainer
    );


    // Add card to category grid
    categoryGrid.appendChild(categoryCard);

}


// ============================================
// 6. LOAD SAVED CATEGORIES
// ============================================

function loadCategories() {

    // Retrieve current user session
    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        return;
    }


    // Retrieve all stored categories
    const categories = ExpenseStorage.getCategories();


    // Filter categories belonging to current user
    const userCategories = categories.filter(category =>

        category.userId === currentSession.userId

    );


    // Display each saved category
    userCategories.forEach(category => {

        renderCategory(category);

    });

}


// ============================================
// 7. LOAD CATEGORIES WHEN PAGE OPENS
// ============================================

loadCategories();
