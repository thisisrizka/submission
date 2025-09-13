const STORAGE_KEY = 'BOOKSHELF_APPS';
const formEl = document.getElementById('bookForm');
const titleInput = document.getElementById('bookFormTitle');
const authorInput = document.getElementById('bookFormAuthor');
const yearInput = document.getElementById('bookFormYear');
const isCompleteInput = document.getElementById('bookFormIsComplete');
const submitBtn = document.getElementById('bookFormSubmit');
const submitBtnSpan = submitBtn.querySelector('span');

const searchFormEl = document.getElementById('searchBook');
const searchInput = document.getElementById('searchBookTitle');

const incompleteListEl = document.getElementById('incompleteBookList');
const completeListEl = document.getElementById('completeBookList');

let books = [];
let editingId = null;
let searchQuery = '';

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function generateId() {
  return Date.now();
}

function clearSampleItems() {
  [incompleteListEl, completeListEl].forEach((list) => {
    while (list.firstChild) list.removeChild(list.firstChild);
  });
}

function createBookElement(book) {
  const container = document.createElement('div');
  container.setAttribute('data-bookid', String(book.id));
  container.setAttribute('data-testid', 'bookItem');

  const h3 = document.createElement('h3');
  h3.setAttribute('data-testid', 'bookItemTitle');
  h3.textContent = book.title;
  container.appendChild(h3);

  const pAuthor = document.createElement('p');
  pAuthor.setAttribute('data-testid', 'bookItemAuthor');
  pAuthor.textContent = 'Penulis: ' + book.author;
  container.appendChild(pAuthor);

  const pYear = document.createElement('p');
  pYear.setAttribute('data-testid', 'bookItemYear');
  pYear.textContent = 'Tahun: ' + book.year;
  container.appendChild(pYear);

  const btnWrap = document.createElement('div');

  const toggleBtn = document.createElement('button');
  toggleBtn.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleBtn.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleBtn.addEventListener('click', function () {
    toggleComplete(book.id);
  });
  btnWrap.appendChild(toggleBtn);

  const deleteBtn = document.createElement('button');
  deleteBtn.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteBtn.textContent = 'Hapus Buku';
  deleteBtn.addEventListener('click', function () {
    deleteBook(book.id);
  });
  btnWrap.appendChild(deleteBtn);

  const editBtn = document.createElement('button');
  editBtn.setAttribute('data-testid', 'bookItemEditButton');
  editBtn.textContent = 'Edit Buku';
  editBtn.addEventListener('click', function () {
    startEdit(book.id);
  });
  btnWrap.appendChild(editBtn);

  container.appendChild(btnWrap);
  return container;
}

function render() {
  clearSampleItems();

  const filteredBooks = !searchQuery
    ? books
    : books.filter((book) => String(book.title).toLowerCase().includes(searchQuery));

  const incompleteBooks = filteredBooks.filter((book) => !book.isComplete);
  const completeBooks = filteredBooks.filter((book) => book.isComplete);

  incompleteBooks.forEach((book) => {
    incompleteListEl.appendChild(createBookElement(book));
  });
  completeBooks.forEach((book) => {
    completeListEl.appendChild(createBookElement(book));
  });
}

function addBook({ title, author, year, isComplete }) {
  books.push({ id: generateId(), title, author, year, isComplete });
  save();
  render();
}

function updateBook(id, { title, author, year, isComplete }) {
  const idx = books.findIndex((book) => book.id === id);
  if (idx === -1) return;
  books[idx] = { ...books[idx], title, author, year, isComplete };
  save();
  render();
}

function deleteBook(id) {
  if (!confirm('Hapus buku ini?')) return;
  books = books.filter((book) => book.id !== id);
  save();
  render();
  if (editingId === id) resetForm();
}

function toggleComplete(id) {
  const target = books.find((book) => book.id === id);
  if (!target) return;
  target.isComplete = !target.isComplete;
  save();
  render();
}

function startEdit(id) {
  const target = books.find((book) => book.id === id);
  if (!target) return;

  editingId = id;
  titleInput.value = target.title;
  authorInput.value = target.author;
  yearInput.value = String(target.year);
  isCompleteInput.checked = target.isComplete;

  submitBtn.firstChild.nodeValue = 'Simpan Perubahan ke rak ';
  submitBtnSpan.textContent = target.isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
}

function resetForm() {
  editingId = null;
  formEl.reset();
  submitBtn.firstChild.nodeValue = 'Masukkan Buku ke rak ';
  submitBtnSpan.textContent = isCompleteInput.checked ? 'Selesai dibaca' : 'Belum selesai dibaca';
}

function syncSubmitSpan() {
  submitBtnSpan.textContent = isCompleteInput.checked ? 'Selesai dibaca' : 'Belum selesai dibaca';
}

formEl.addEventListener('submit', function (event) {
  event.preventDefault();
  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const year = parseInt(yearInput.value, 10);
  const isComplete = !!isCompleteInput.checked;

  if (!title || !author || Number.isNaN(year)) {
    alert('Mohon isi judul, penulis, dan tahun dengan benar.');
    return;
  }

  if (editingId !== null) {
    updateBook(editingId, { title, author, year, isComplete });
  } else {
    addBook({ title, author, year, isComplete });
  }
  resetForm();
});

isCompleteInput.addEventListener('change', syncSubmitSpan);

searchFormEl.addEventListener('submit', function (event) {
  event.preventDefault();
  searchQuery = (searchInput.value || '').toLowerCase();
  render();
});

searchInput.addEventListener('input', function () {
  searchQuery = (searchInput.value || '').toLowerCase();
  render();
});

function init() {
  books = load();
  syncSubmitSpan();
  render(); 
}

document.addEventListener('DOMContentLoaded', init);
