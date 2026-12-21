// Application Controller

document.addEventListener("DOMContentLoaded",() => {

    // get the current page filename
    const currentPage = window.location.pathname
    .split("/")
    .pop()
    .toLowerCase();

    // Pages that require login
    const protectedPages = [
        "dashboard.html",
        "my-expenses",
        "categories.html"
    ];

    // Pages that should only be accessed when logged out

    const authPages = [
        "login.html",
        "signup.html"
    ];

    // Retrive the current login session
    
    const session = ExpenseStorage.getSession();

    const isProtectedPage = protectedPages.includes(currentPage);
    const isAuthPage = authPages.includes(currentPage);

    // Protect pages from unauthenticated users

    if(isProtectedPage && !session)
    {
        window.location.replace("login.html");
        return;
    }

    // Redirect logged-in users

    if(isAuthPage && session)
    {
        window.location.replace("dashboard.html");
        return;
    }

    // Handle Log-out

    const logoutLink = document.querySelector(".logout-section a");

    if(logoutLink)
    {
        logoutLink.addEventListener("click",(event) => {

            event.preventDefault();

            //clear only the current session
            ExpenseStorage.clearSession();

            // Redirect to login
            window.location.replace("login.html");
        });
    }
});