// app.js
const express = require("express");
const app = express();
app.use(express.json());

// ---------------------------
// Sample In-Memory Data
// ---------------------------
let books = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", available: true },
  { id: 2, title: "1984", author: "George Orwell", available: true },
  { id: 3, title: "To Kill a Mockingbird", author: "Harper Lee", available: false }
];

let users = [
  { id: 1, name: "Alice", subscription: "Premium", borrowedBooks: [3] },
  { id: 2, name: "Bob", subscription: "Basic", borrowedBooks: [] }
];

// ---------------------------
// Part A: ROUTING BASICS
// ---------------------------

// 1️⃣ View all books
app.get("/books", (req, res) => {
  res.json(books);
});

// 2️⃣ Manage user subscriptions
// View all users
app.get("/users", (req, res) => {
  res.json(users);
});

// Add a new user
app.post("/users", (req, res) => {
  const newUser = { id: users.length + 1, ...req.body, borrowedBooks: [] };
  users.push(newUser);
  res.status(201).json({ message: "User added successfully", user: newUser });
});

// Update subscription
app.put("/users/:id/subscription", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: "User not found" });

  user.subscription = req.body.subscription;
  res.json({ message: "Subscription updated", user });
});

// 3️⃣ Borrow a book
app.post("/borrow/:userId/:bookId", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.userId));
  const book = books.find(b => b.id === parseInt(req.params.bookId));

  if (!user) return res.status(404).json({ message: "User not found" });
  if (!book) return res.status(404).json({ message: "Book not found" });
  if (!book.available) return res.status(400).json({ message: "Book is not available" });

  book.available = false;
  user.borrowedBooks.push(book.id);
  res.json({ message: `${user.name} borrowed "${book.title}"` });
});

// 4️⃣ Return a book
app.post("/return/:userId/:bookId", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.userId));
  const book = books.find(b => b.id === parseInt(req.params.bookId));

  if (!user || !book) return res.status(404).json({ message: "User or Book not found" });

  const index = user.borrowedBooks.indexOf(book.id);
  if (index === -1) return res.status(400).json({ message: "Book not borrowed by this user" });

  user.borrowedBooks.splice(index, 1);
  book.available = true;

  res.json({ message: `${user.name} returned "${book.title}"` });
});

// ---------------------------
// Part B: PATH PARAMETERS
// ---------------------------

// 1️⃣ Fetch details about a specific book
app.get("/books/:id", (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
});

// 2️⃣ Retrieve a specific user's borrowing history
app.get("/users/:id/history", (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: "User not found" });

  const borrowedDetails = books.filter(b => user.borrowedBooks.includes(b.id));
  res.json({
    user: user.name,
    borrowedBooks: borrowedDetails
  });
});

// ---------------------------
// Start Server
// ---------------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`📚 Library API running at http://localhost:${PORT}`);
});