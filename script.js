
// INITIAL BOOK COLLECTION

const defaultBooks = [
    {
        id: 1,
        title: "The Pragmatic Programmer",
        author: "Andrew Hunt, David Thomas",
        category: "Technology",
        image: "",
        issued: false
    },
    {
        id: 2,
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Technology",
        image: "",
        issued: false
    },
    {
        id: 3,
        title: "Atomic Habits",
        author: "James Clear",
        category: "Education",
        image: "",
        issued: false
    },
    {
        id: 4,
        title: "Out of our Minds",
        author: "Ken Robinson",
        category: "Education",
        image: "",
        issued: false
    },
    {
        id: 5,
        title: "Make It Stick",
        author: "peter C. Brown, Henry L. Roediger III, Mark A. McDaniel",
        category: "Education",
        image: "",
        issued: true
    },
    {
        id: 6,
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        category: "Science",
        image: "",
        issued: true
    },
    {
        id: 7,
        title: "Replacable You",
        author: "Ed Yong",
        category: "Science",
        image: "",
        issued: true
    },
    {
        id: 8,
        title: "Sapiens: A Brief History of Humankind",
        author: "Yuval Noah Harari",
        category: "Science",
        image: "",
        issued: false
    },
    {
        id: 9,
        title: "Wings of Fire",
        author: "A.P.J. Abdul Kalam",
        category: "Biography",
        image: "",
        issued: false
    },
    {
        id: 10,
        title: "The One: Cricket, My Life And More",
        author: "Shikhar Dhawan",
        category: "Biography",
        image: "",
        issued: false
    },
    {
        id: 11,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        category: "Fiction",
        image: "",
        issued: true
    },  
    {
        id: 12,
        title: "The God of Small Things",
        author: "Arundhati Roy",
        category: "Fiction",
        image: "",
        issued: true
    },
    {
        id: 13,
        title: "The Namesake",
        author: "Jhumpa Lahiri",
        category: "Fiction",
        image: "",
        issued: false
    }
    	
    
];

// LOAD DATA FROM LOCAL STORAGE

let books;

try {
    const savedBooks = localStorage.getItem("libraryBooks");
    books = savedBooks ? JSON.parse(savedBooks) : defaultBooks;
    if (!Array.isArray(books)) books = defaultBooks;
} catch {
    books = defaultBooks;
}

let currentPage = "dashboard";

// HTML ELEMENTS

const bookGrid = document.getElementById("bookGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const modal = document.getElementById("bookModal");
const bookForm = document.getElementById("bookForm");

// SAVE BOOKS

function saveBooks() {
    localStorage.setItem("libraryBooks", JSON.stringify(books));
}

// UPDATE DASHBOARD STATISTICS

function updateStats() {
    const available = books.filter(book => !book.issued).length;
    const issued = books.filter(book => book.issued).length;

    const categories = new Set(
        books.map(book => book.category)
    );

    document.getElementById("totalBooks").textContent = books.length;
    document.getElementById("availableBooks").textContent = available;
    document.getElementById("issuedBooks").textContent = issued;
    document.getElementById("totalCategories").textContent = categories.size;
}

// DISPLAY BOOKS

function displayBooks() {

    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    let filteredBooks = books.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue) ||
            book.category.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            book.category === selectedCategory;

        const matchesPage =
            currentPage !== "issued" || book.issued;

        return matchesSearch && matchesCategory && matchesPage;
    });

    bookGrid.innerHTML = "";

    document.getElementById("bookCount").textContent =
        `${filteredBooks.length} Books`;

    if (filteredBooks.length === 0) {
        bookGrid.innerHTML = `
            <div class="empty-message">
                <h3>📚 No Books Found</h3>
                <p>Try another search or add a new book.</p>
            </div>
        `;
        return;
    }

    filteredBooks.forEach(book => {

        const card = document.createElement("div");
        card.className = "book-card";

        const cover = document.createElement("div");
        cover.className = "book-cover";

        if (book.image) {
            const img = document.createElement("img");
            img.src = book.image;
            img.alt = book.title;
            img.onerror = () => {
                cover.textContent = "📖";
            };
            cover.appendChild(img);
        } else {
            cover.textContent = "📖";
        }

        const info = document.createElement("div");
        info.className = "book-info";

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = book.category;

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.className = "author";
        author.textContent = "By " + book.author;

        const status = document.createElement("p");
        status.className = "status " +
            (book.issued ? "issued" : "available");

        status.textContent = book.issued
            ? "● Currently Issued"
            : "● Available";

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const actionButton = document.createElement("button");
        actionButton.className = book.issued
            ? "return-btn"
            : "issue-btn";

        actionButton.textContent = book.issued
            ? "Return"
            : "Issue Book";

        actionButton.dataset.action = book.issued
            ? "return"
            : "issue";

        actionButton.dataset.id = book.id;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = book.id;

        actions.append(actionButton, deleteButton);

        info.append(category, title, author, status, actions);
        card.append(cover, info);

        bookGrid.appendChild(card);
    });
}

// ADD NEW BOOK

bookForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newBook = {
        id: Date.now(),
        title: document.getElementById("bookTitle").value.trim(),
        author: document.getElementById("bookAuthor").value.trim(),
        category: document.getElementById("bookCategory").value,
        image: document.getElementById("bookImage").value.trim(),
        issued: false
    };

    books.push(newBook);

    saveBooks();
    updateStats();

    bookForm.reset();
    modal.classList.remove("show");

    currentPage = "books";
    updatePage();
});

// ISSUE, RETURN AND DELETE BOOKS

bookGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const book = books.find(item => item.id === id);

    if (!book) return;

    if (action === "issue") {

        book.issued = true;
        alert(`"${book.title}" has been issued successfully!`);

    } else if (action === "return") {

        book.issued = false;
        alert(`"${book.title}" has been returned successfully!`);

    } else if (action === "delete") {

        const confirmed = confirm(
            `Are you sure you want to delete "${book.title}"?`
        );

        if (!confirmed) return;

        books = books.filter(item => item.id !== id);
    }

    saveBooks();
    updateStats();
    displayBooks();
});

// SEARCH BOOKS

searchInput.addEventListener("input", displayBooks);

// FILTER BY CATEGORY

categoryFilter.addEventListener("change", displayBooks);

// NAVIGATION

const navLinks = document.querySelectorAll(".nav-link");

function updatePage() {

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === currentPage
        );
    });

    const titles = {
        dashboard: "Library Dashboard",
        books: "All Books",
        issued: "Issued Books"
    };

    const sectionTitles = {
        dashboard: "Explore Books",
        books: "All Books Collection",
        issued: "Currently Issued Books"
    };

    document.getElementById("page-title").textContent =
        titles[currentPage];

    document.getElementById("section-title").textContent =
        sectionTitles[currentPage];

    displayBooks();
}

navLinks.forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        currentPage = this.dataset.page;

        searchInput.value = "";
        categoryFilter.value = "all";

        updatePage();
    });
});

// OPEN AND CLOSE MODAL

document.getElementById("openModal").addEventListener("click", () => {
    modal.classList.add("show");
});

document.getElementById("closeModal").addEventListener("click", () => {
    modal.classList.remove("show");
});

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        modal.classList.remove("show");
    }
});

// INITIALIZE APPLICATION

updateStats();
updatePage();
