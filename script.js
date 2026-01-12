const myLibrary = [];
const STORAGE_KEY = "STORAGE_BOOKS";
let toastTimeout;
let itemsToShow = 10;
let itemsPerLoad = 10;

// dom element
const libraryContainer = document.getElementById("library-container");
const toast = document.getElementById("toast");

// show toast message
const showToast = (message) => {
  const messageEl = toast.querySelector(".toast-message");
  messageEl.textContent = message;
  toast.classList.add("show");
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
};

// book constructor / blueprint
class Book {
  constructor(title, author, pages, isRead, id = null) {
    this.title = title;
    this.author = author;
    this.pages = pages;
    this.isRead = isRead;
    // if id is provided (loading from storage), use it; otherwise generate a new UUID
    this.id = id ? id : crypto.randomUUID();
  }

  // method to toggle read status
  toggleRead() {
    this.isRead = !this.isRead;
  }
}

// save to local storage
const saveToStorage = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(myLibrary));
};

// load from local storage
const loadFromStorage = () => {
  myLibrary.length = 0;
  const serializedData = localStorage.getItem(STORAGE_KEY);
  if (!serializedData) return;

  const data = JSON.parse(serializedData);
  data.forEach((book) => {
    myLibrary.push(
      new Book(book.title, book.author, book.pages, book.isRead, book.id)
    );
  });
};

// add book
const addBookToLibrary = (title, author, pages, isRead) => {
  const newBook = new Book(title, author, pages, isRead);
  myLibrary.push(newBook);
  saveToStorage();
  renderLibrary();
};

// render library
const renderLibrary = () => {
  libraryContainer.innerHTML = "";

  const booksToDisplay = myLibrary.slice(0, itemsToShow).reverse();

  booksToDisplay.forEach((book) => {
    const card = document.createElement("div");
    card.classList.add("book-card");
    card.setAttribute("data-id", book.id);

    card.innerHTML = `
      <h3>${book.title}</h3>
      <p>by ${book.author}</p>
      <p>${book.pages} pages</p>
      <div class="read-status ${book.isRead ? "read-true" : "read-false"}">
        ${book.isRead ? "Read" : "Not Read"}
      </div>
      <div class="btn-group">
        <button class="btn-secondary">Change Status</button>
        <button class="btn-delete">Remove</button>
      </div>
    `;

    libraryContainer.append(card);
  });

  // load more button
  updateLoadMoreButton();
};

const updateLoadMoreButton = () => {
  let loadMoreBtn = document.getElementById("load-more-btn");

  if (!loadMoreBtn) {
    loadMoreBtn = document.createElement("button");
    loadMoreBtn.id = "load-more-btn";
    loadMoreBtn.className = "btn-primary";
    loadMoreBtn.textContent = "Load More";
    loadMoreBtn.style.margin = "2rem auto";
    loadMoreBtn.style.display = "block";
    libraryContainer.parentElement.appendChild(loadMoreBtn);

    // event listener for load more
    loadMoreBtn.addEventListener("click", () => {
      itemsToShow += itemsPerLoad;
      renderLibrary();
    });
  }

  // hide load more button if all items are shown
  if (itemsToShow >= myLibrary.length) {
    loadMoreBtn.style.display = "none";
  } else {
    loadMoreBtn.style.display = "block";
  }
};

// dialog modal
const addBookBtn = document.getElementById("add-book-btn");
const bookDialog = document.getElementById("book-dialog");
const bookForm = document.getElementById("book-form");
const buttonsForm = document.querySelectorAll(".form-actions button");
const closeDialog = buttonsForm[0];

// open modal
const openModal = () => {
  bookDialog.showModal();
};

// close modal
const closeModal = () => {
  bookDialog.close();
  bookForm.reset();
};

// handle form
const handleForm = (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value;
  const author = document.getElementById("author").value;
  const pages = document.getElementById("pages").value;
  const read = document.getElementById("read").checked;

  if (!title || !author || !pages)
    return alert("Please fill in all form fields.");

  addBookToLibrary(title, author, pages, read);
  console.log({ title, author, pages, read });
  showToast(`${title} added to library!`);
  closeModal();
};

// find index book
const findIndexBook = (id) => myLibrary.findIndex((book) => book.id === id);

// find object book
const findBook = (id) => myLibrary.find((book) => book.id === id);

// change status read
const changeStatus = (id) => {
  const book = findBook(id);
  // console.log(book);

  if (!book) return;

  book.toggleRead();

  showToast(`${book.title} marked as ${book.isRead ? "Read" : "Not Read"}`);

  saveToStorage();
  renderLibrary();
};

// remove book card
const removeBook = (id) => {
  const index = findIndexBook(id);
  // console.log(myLibrary[index]);
  const bookData = findBook(id);

  if (index === -1) return;

  myLibrary.splice(index, 1);

  showToast(`${bookData.title} removed from library.`);
  saveToStorage();
  renderLibrary();
};

// handle actions book card
const actionsBook = () => {
  libraryContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button");

    if (!btn) return;

    const card = btn.closest(".book-card");
    const bookId = card.getAttribute("data-id");

    if (btn.classList.contains("btn-secondary")) {
      changeStatus(bookId);
    }

    if (btn.classList.contains("btn-delete")) {
      removeBook(bookId);
    }
  });
};

// event listener
document.addEventListener("DOMContentLoaded", () => {
  addBookBtn.addEventListener("click", openModal);
  if (closeDialog) closeDialog.addEventListener("click", closeModal);
  bookForm.addEventListener("submit", handleForm);
  actionsBook();
  loadFromStorage();
  renderLibrary();
});

// testing
// addBookToLibrary("The Hobbit", "J.R.R. Tolkien", 295, true);
// addBookToLibrary("1984", "George Orwell", 328, false);
// console.log(myLibrary);

// for (let i = 1; i <= 100; i++) {
//   addBookToLibrary(`Book Title ${i}`, `Author ${i}`, 100 + i, i % 2 === 0);
// }
