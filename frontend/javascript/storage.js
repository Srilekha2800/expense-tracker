// Implementation of local storage for storing and retrieving the users data

// Centralized names for Local Storage keys
const STORAGE_KEYS = {
    USERS: "expense_tracker_users",
    SESSION: "expense_tracker_session",
    CATEGORIES: "expense_tracker_categories",
    TRANSACTIONS: "expense_tracker_transactions"
};


// Retrieve and convert stored JSON data

function getStoredData(key, defaultValue) {

    const storedData = localStorage.getItem(key);

    if(storedData == null)
    {
        return defaultValue;
    }

    try {
        return JSON.parse(storedData);
    }
    catch(error) {
        console.error(`Invalid data stored for the key: ${key}`,error);
    }

    return defaultValue;
}


// Retrieve all registered users 

function getUsers() {

    const users = getStoredData(STORAGE_KEYS.USERS, []);

    return Array.isArray(users) ? users : [];
}

// Save the complete users array 

function saveUsers(users) {
    if(!Array.isArray(users))
    {
        throw new TypeError("Users must be an array.");
    }

    localStorage.setItem(
        STORAGE_KEYS.USERS,JSON.stringify(users)
    );
}


// Retrieve the current logged-in user session
function getSession()
{
    const session = getStoredData(STORAGE_KEYS.SESSION,null);

    if(session === null || typeof session !== "object" || typeof session.userId !== "string")
    {
        return null;
    }

    return session;
}

// Save the current User's session

function saveSession(session)
{
    if(!session || typeof session !== "object" || typeof session.userId !== "string")
    {
        throw new TypeError("A valid user session is required")
    }
    localStorage.setItem(STORAGE_KEYS.SESSION,JSON.stringify(session));
}

// clear the current user's session

function clearSession() 
{
    localStorage.removeItem(STORAGE_KEYS.SESSION);
}

// retrieve the categories
function getCategories()
{
    const categories = getStoredData(STORAGE_KEYS.CATEGORIES,[]);
    return Array.isArray(categories)? categories : [];
}

// save the categories
function saveCategories(categories)
{
    if(!Array.isArray(categories))
    {
        throw new TypeError("Categories must be an array.");
    }
    localStorage.setItem(STORAGE_KEYS.CATEGORIES,JSON.stringify(categories));
}

// retrieve the transactions
function getTransactions() 
{
    const transactions = getStoredData(STORAGE_KEYS.TRANSACTIONS,[]);
    return Array.isArray(transactions)? transactions : [];
}

// Save the transactions
function saveTransactions(transactions)
{
    if(!Array.isArray(transactions))
    {
        throw new TypeError("Transactions must be an array.");
    }
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS,JSON.stringify(transactions));
}

// Public storage API

window.ExpenseStorage = {
    getUsers,
    saveUsers,
    getSession,
    saveSession,
    clearSession,
    getCategories,
    saveCategories,
    getTransactions,
    saveTransactions
};
