// ==========================================
//  SELECT REQUIRED HTML ELEMENTS
// ==========================================

const openCategoryButton = document.getElementById("openAddCategory");

const addCategoryModal = document.getElementById("addCategoryModal");
const addCategoryForm = document.getElementById("addCategoryForm");

const categoryGrid = document.getElementById("categoryGrid");
const categoryEmptyState = document.getElementById("categoryEmptyState");

// Edit Category elements

const editCategoryModal = document.getElementById("editCategoryModal");
const editCategoryForm = document.getElementById("editCategoryForm");

const editCategoryId = document.getElementById("editCategoryId");
const editCategoryName = document.getElementById("editCategoryName");
const editCategoryBudget = document.getElementById("editCategoryBudget");
const editCategoryColor = document.getElementById("editCategoryColor");

// Delete Category elements

const deleteCategoryModal = document.getElementById("deleteCategoryModal");
const deleteCategoryMessage = document.getElementById("deleteCategoryMessage");
const confirmDeleteCategory = document.getElementById("confirmDeleteCategory");

// Temporarily stores the category ID selected for deletion

let selectedDeleteCategoryId = null;


// ==========================================
//  MODAL OPENING AND CLOSING
// ==========================================

// Open Add Category modal

openCategoryButton.addEventListener("click", function () {

    addCategoryModal.hidden = false;

});


// Close modal buttons

const closeModalButtons = document.querySelectorAll("[data-close-modal]");

closeModalButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const modalId = button.getAttribute("data-close-modal");

        const modal = document.getElementById(modalId);

        modal.hidden = true;

        // Clear temporary delete selection when closing Delete modal

        if (modalId === "deleteCategoryModal") {
            selectedDeleteCategoryId = null;
        }

    });

});


// ==========================================
//  HANDLE ADD CATEGORY FORM SUBMISSION
// ==========================================

addCategoryForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Read user-entered values

    const categoryNameInput = document.getElementById("newCategoryName");
    const categoryBudgetInput = document.getElementById("newCategoryBudget");
    const categoryColorInput = document.getElementById("newCategoryColor");

    const categoryName = categoryNameInput.value.trim();
    const budgetValue = categoryBudgetInput.value;
    const categoryColor = categoryColorInput.value;

    const selectedCategoryIcon = document.querySelector(
        'input[name="categoryIcon"]:checked'
    );


    // Validate category name

    if (categoryName === "") {

        alert("Please enter the category name");
        categoryNameInput.focus();
        return;

    }


    // Validate category budget

    let categoryBudget = 0;

    if (budgetValue !== "") {

        categoryBudget = Number(budgetValue);

        if (!Number.isFinite(categoryBudget) || categoryBudget < 0) {

            alert("Please enter a valid category budget");
            categoryBudgetInput.focus();
            return;

        }

    }


    // Validate category icon

    if (!selectedCategoryIcon) {

        alert("Please select a category icon");
        return;

    }

    const categoryIcon = selectedCategoryIcon.value;


    // Retrieve current user session

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        alert("Please login before adding a category");
        return;

    }


    // Retrieve existing categories

    const existingCategories = ExpenseStorage.getCategories();


    // Check duplicate category names for the current user

    const duplicateCategory = existingCategories.some(category =>

        category.userId === currentSession.userId &&
        category.name.trim().toLowerCase() === categoryName.toLowerCase()

    );


    if (duplicateCategory) {

        alert("This category already exists");
        categoryNameInput.focus();
        return;

    }


    // Create new category object

    const category = {

        id: crypto.randomUUID(),
        userId: currentSession.userId,
        name: categoryName,
        icon: categoryIcon,
        budget: categoryBudget,
        color: categoryColor,
        totalSpent: 0,
        transactionCount: 0,
        createdAt: new Date().toISOString(),
        isActive: true

    };


    // Add category to existing array

    existingCategories.push(category);


    // Save categories

    ExpenseStorage.saveCategories(existingCategories);


    // Refresh category cards

    loadCategories();


    // Reset and close form

    addCategoryForm.reset();

    addCategoryModal.hidden = true;


    alert("Category added successfully!");

});


// ==========================================
//  RENDER ONE CATEGORY CARD
// ==========================================

function renderCategory(category) {

    const categoryCard = document.createElement("article");

    categoryCard.className = "category-card";

    categoryCard.dataset.categoryId = category.id;
    categoryCard.dataset.category = category.name;
    categoryCard.dataset.userCreated = "true";


    // Category Header

    const categoryHeader = document.createElement("div");
    categoryHeader.className = "category-card-header";


    // Category Actions Container

    const categoryActions = document.createElement("div");
    categoryActions.className = "category-actions";


    // Three-dot menu button

    const categoryActionsButton = document.createElement("button");

    categoryActionsButton.type = "button";
    categoryActionsButton.className = "category-menu-button";
    categoryActionsButton.textContent = "⋮";


    // Category Menu Container

    const categoryMenu = document.createElement("div");

    categoryMenu.className = "category-menu";
    categoryMenu.hidden = true;


    // Toggle menu visibility

    categoryActionsButton.addEventListener("click", function () {

        // Close other category menus first

        const allCategoryMenus = categoryGrid.querySelectorAll(".category-menu");

        allCategoryMenus.forEach(function (menu) {

            if (menu !== categoryMenu) {
                menu.hidden = true;
            }

        });


        // Toggle the clicked category menu

        categoryMenu.hidden = !categoryMenu.hidden;

    });


    // Edit Menu Button

    const categoryMenuEdit = document.createElement("button");

    categoryMenuEdit.type = "button";
    categoryMenuEdit.className = "category-menu-edit";
    categoryMenuEdit.textContent = "Edit";

    categoryMenuEdit.dataset.action = "edit";
    categoryMenuEdit.dataset.categoryId = category.id;


    // Delete Menu Button

    const categoryMenuDelete = document.createElement("button");

    categoryMenuDelete.type = "button";
    categoryMenuDelete.className = "category-menu-delete";
    categoryMenuDelete.textContent = "Delete";

    categoryMenuDelete.dataset.action = "delete";
    categoryMenuDelete.dataset.categoryId = category.id;


    // Category Identity Container

    const categoryIdentity = document.createElement("div");

    categoryIdentity.className = "category-identity";


    // Category Icon

    const icon = document.createElement("span");

    icon.className = "category-icon";
    icon.textContent = category.icon;
    icon.style.backgroundColor = category.color;


    // Category Details

    const categoryDetails = document.createElement("div");


    // Category Name

    const categoryTitle = document.createElement("h3");

    categoryTitle.textContent = category.name;


    // Transaction Count

    const categoryDescription = document.createElement("p");

    categoryDescription.textContent =
        `${category.transactionCount} transactions`;


    // Arrange Category Details

    categoryDetails.append(categoryTitle, categoryDescription);

    categoryIdentity.append(icon, categoryDetails);


    // Arrange Category Menu

    categoryMenu.append(categoryMenuEdit, categoryMenuDelete);

    categoryActions.append(categoryActionsButton, categoryMenu);

    categoryHeader.append(categoryIdentity, categoryActions);


    // Category Budget Container

    const categoryBudgetContainer = document.createElement("div");

    categoryBudgetContainer.className = "category-budget";


    // Budget Heading

    const budgetHeading = document.createElement("div");

    budgetHeading.className = "budget-heading";


    // Budget Label

    const budgetLabel = document.createElement("span");

    budgetLabel.textContent = "Monthly Budget";


    // Budget Amount

    const budgetAmount = document.createElement("strong");

    budgetAmount.textContent =
        `₹${Number(category.budget || 0).toLocaleString("en-IN")}`;


    // Arrange Budget Elements

    budgetHeading.append(budgetLabel, budgetAmount);

    categoryBudgetContainer.append(budgetHeading);


    // Assemble Category Card

    categoryCard.append(
        categoryHeader,
        categoryBudgetContainer
    );


    // Add Card to Category Grid

    categoryGrid.appendChild(categoryCard);

}


// ==========================================
//  HANDLE EDIT AND DELETE MENU CLICKS
// ==========================================

categoryGrid.addEventListener("click", function (event) {

    // Identify clicked Edit/Delete button

    const actionButton = event.target.closest("[data-action]");


    // Stop if the clicked element is not an action button

    if (!actionButton || !categoryGrid.contains(actionButton)) {
        return;
    }


    // Retrieve action and category ID

    const action = actionButton.dataset.action;

    const categoryId = actionButton.dataset.categoryId;


    // Close the clicked category menu

    const categoryMenu = actionButton.closest(".category-menu");

    if (categoryMenu) {
        categoryMenu.hidden = true;
    }


    // Handle Edit action

    if (action === "edit") {

        openEditCategory(categoryId);

    }


    // Handle Delete action

    else if (action === "delete") {

        openDeleteCategory(categoryId);

    }

});


// ==========================================
//  OPEN AND POPULATE EDIT CATEGORY MODAL
// ==========================================

function openEditCategory(categoryId) {

    // Retrieve current session

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        alert("Please login to edit categories");
        return;

    }


    // Retrieve all categories

    const categories = ExpenseStorage.getCategories();


    // Find selected category belonging to current user

    const selectedCategory = categories.find(category =>

        category.id === categoryId &&
        category.userId === currentSession.userId &&
        category.isActive !== false

    );


    // Check whether category exists

    if (!selectedCategory) {

        alert("Category not found");
        return;

    }


    // Populate hidden category ID field

    editCategoryId.value = selectedCategory.id;


    // Populate category name

    editCategoryName.value = selectedCategory.name;


    // Populate category budget

    editCategoryBudget.value = selectedCategory.budget ?? 0;


    // Populate category color

    editCategoryColor.value = selectedCategory.color || "#15966A";


    // Select the existing category icon

    const editIconRadios = document.querySelectorAll(
        'input[name="editCategoryIcon"]'
    );

    editIconRadios.forEach(function (radio) {

        radio.checked = radio.value === selectedCategory.icon;

    });


    // Open Edit Category modal

    editCategoryModal.hidden = false;

}


// ==========================================
//  HANDLE EDIT CATEGORY FORM SUBMISSION
// ==========================================

editCategoryForm.addEventListener("submit", function (event) {

    event.preventDefault();


    // Read updated values

    const categoryId = editCategoryId.value;

    const categoryName = editCategoryName.value.trim();

    const budgetValue = editCategoryBudget.value;

    const categoryColor = editCategoryColor.value;


    // Validate category name

    if (categoryName === "") {

        alert("Please enter the category name");

        editCategoryName.focus();

        return;

    }


    // Validate category budget

    let categoryBudget = 0;

    if (budgetValue !== "") {

        categoryBudget = Number(budgetValue);

        if (!Number.isFinite(categoryBudget) || categoryBudget < 0) {

            alert("Please enter a valid category budget");

            editCategoryBudget.focus();

            return;

        }

    }


    // Validate selected icon

    const selectedIcon = document.querySelector(
        'input[name="editCategoryIcon"]:checked'
    );


    if (!selectedIcon) {

        alert("Please select a category icon");

        return;

    }


    const categoryIcon = selectedIcon.value;


    // Retrieve current session

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        alert("Please login before editing a category");

        return;

    }


    // Retrieve categories

    const categories = ExpenseStorage.getCategories();


    // Find the category being edited

    const categoryIndex = categories.findIndex(category =>

        category.id === categoryId &&
        category.userId === currentSession.userId &&
        category.isActive !== false

    );


    if (categoryIndex === -1) {

        alert("Category not found");

        return;

    }


    // Check duplicate names, excluding the current category

    const duplicateCategory = categories.some(category =>

        category.userId === currentSession.userId &&
        category.isActive !== false &&
        category.id !== categoryId &&
        category.name.trim().toLowerCase() === categoryName.toLowerCase()

    );


    if (duplicateCategory) {

        alert("Another category with this name already exists");

        editCategoryName.focus();

        return;

    }


    // Retrieve existing category object

    const existingCategory = categories[categoryIndex];


    // Update only editable properties

    categories[categoryIndex] = {

        ...existingCategory,

        name: categoryName,
        icon: categoryIcon,
        budget: categoryBudget,
        color: categoryColor

    };


    // Save updated categories

    ExpenseStorage.saveCategories(categories);


    // Refresh category cards

    loadCategories();


    // Reset Edit form

    editCategoryForm.reset();


    // Close Edit modal

    editCategoryModal.hidden = true;


    alert("Category updated successfully!");

});


// ==========================================
//  OPEN DELETE CONFIRMATION MODAL
// ==========================================

function openDeleteCategory(categoryId) {

    // Retrieve current session

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        alert("Please login to delete categories");

        return;

    }


    // Retrieve categories

    const categories = ExpenseStorage.getCategories();


    // Find selected category belonging to current user

    const selectedCategory = categories.find(category =>

        category.id === categoryId &&
        category.userId === currentSession.userId &&
        category.isActive !== false

    );


    if (!selectedCategory) {

        alert("Category not found");

        return;

    }


    // Store selected category ID temporarily

    selectedDeleteCategoryId = selectedCategory.id;


    // Update confirmation message

    deleteCategoryMessage.textContent =

        `Are you sure you want to deactivate "${selectedCategory.name}"? ` +
        `Any existing transactions linked to this category will be retained. ` +
        `The category will no longer appear in your active categories.`;


    // Open Delete Confirmation modal

    deleteCategoryModal.hidden = false;

}


// ==========================================
//  CONFIRM CATEGORY DEACTIVATION
// ==========================================

confirmDeleteCategory.addEventListener("click", function () {

    // Check whether a category was selected

    if (!selectedDeleteCategoryId) {

        alert("Please select a category");

        return;

    }


    // Retrieve current session

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        alert("Please login before deleting a category");

        return;

    }


    // Retrieve categories

    const categories = ExpenseStorage.getCategories();


    // Find selected category belonging to current user

    const categoryIndex = categories.findIndex(category =>

        category.id === selectedDeleteCategoryId &&
        category.userId === currentSession.userId &&
        category.isActive !== false

    );


    if (categoryIndex === -1) {

        alert("Category not found or already deactivated");

        deleteCategoryModal.hidden = true;

        selectedDeleteCategoryId = null;

        return;

    }


    // Soft delete: mark category as inactive

    categories[categoryIndex].isActive = false;


    // Save categories without removing the category object

    ExpenseStorage.saveCategories(categories);


    // Refresh category cards

    loadCategories();


    // Close Delete modal

    deleteCategoryModal.hidden = true;


    // Clear temporary category ID

    selectedDeleteCategoryId = null;


    alert("Category deactivated successfully!");

});

// ============================
// SEARCH AND FILTER CATEGORIES
// ============================

const searchInput = document.getElementById("categorySearch");
const searchButton = document.getElementById("searchCategoriesButton");

const categoryFilter = document.getElementById("categoryFilter");
const spendingPeriod = document.getElementById("spendingPeriod");

function filterCategories(userCategories)
{
    const searchCategory = searchInput.value.trim().toLowerCase();
    const selectedType = categoryFilter.value;
    const selectedStatus = spendingPeriod.value;

    const filteredCategories = userCategories.filter( function(category) {
    
    const matchesSearch = (category.name || "").toLowerCase().includes(searchCategory);

    // Filter categories based on transaction count
    const transactionCount = Number(category.transactionCount || 0);

    const matchesType = selectedType === "all" || (selectedType === "with-expenses" && category.transactionCount > 0) 
        || (selectedType === "without-expenses" && category.transactionCount === 0);

    // Filter active and inactive categories
    const isActive = category.isActive !== false;

    const matchesStatus =
        (selectedStatus === "active" && isActive) ||
        (selectedStatus === "in-active" && !isActive);

    return matchesSearch && matchesType && matchesStatus;
    });
    renderCategories(filteredCategories);    
}

// Search button
searchButton.addEventListener("click", function() {
    loadCategories();
});

// category Filter
categoryFilter.addEventListener("change", function(){
    loadCategories();
});

// Active / Inactive filter
spendingPeriod.addEventListener("change", function() {
    loadCategories();
});
// ==========================================
//  RENDER ALL CATEGORY CARDS
// ==========================================

function renderCategories(categories) {

    // Clear previously displayed cards
    categoryGrid.innerHTML = "";

    // Check whether categories exist
    if (categories.length === 0) {
        categoryEmptyState.hidden = false;
        return;
    }

    // Hide empty state
    categoryEmptyState.hidden = true;

    // Render every category
    categories.forEach(function (category) {
        renderCategory(category);
    });
}

// ==========================================
//  LOAD CURRENT USER'S ACTIVE CATEGORIES
// ==========================================

function loadCategories() {

    // Retrieve current session

    const currentSession = ExpenseStorage.getSession();

    if (!currentSession) {

        categoryGrid.innerHTML = "";

        categoryEmptyState.hidden = false;

        return;

    }

    // Retrieve all categories
    const categories = ExpenseStorage.getCategories();

    // Filter current user's active categories
    const userCategories = categories.filter(category =>
        category.userId === currentSession.userId
    );

    // Display categories
    filterCategories(userCategories);
}


// ==========================================
// 12. INITIALIZE CATEGORY PAGE
// ==========================================

loadCategories();