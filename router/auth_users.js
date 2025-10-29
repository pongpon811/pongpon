const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

/**
 * Returns true if the username is AVAILABLE (not taken).
 * (The starter lab uses this in /register to check if a name can be used.)
 */
const isValid = (username) => {
  if (!username) return false;
  return !users.find(u => u.username === username);
};

/**
 * Returns true if username/password match a registered user.
 */
const authenticatedUser = (username, password) => {
  if (!username || !password) return false;
  return users.some(u => u.username === username && u.password === password);
};

// --------------------- Task 7: Login ---------------------
// Only registered users can login
// Expect body: { "username": "...", "password": "..." }
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid login. Check username/password." });
  }

  // Sign a JWT and store it in the session (for the auth middleware to verify)
  const accessToken = jwt.sign({ username }, "access", { expiresIn: "1h" });
  req.session.authorization = { accessToken, username };

  return res.status(200).json({ message: "Customer logged in successfully.", username });
});

// ----------------- Task 8: Add/Modify Review -----------------
// Give the review as a query param: ?review=Your%20text
// Requires a logged-in session (authorization middleware handles token check)
regd_users.put("/auth/review/:isbn", (req, res) => {
  const { isbn } = req.params;
  const reviewText = req.query.review;

  if (!req.session?.authorization?.username) {
    return res.status(401).json({ message: "Login required." });
  }
  if (!reviewText) {
    return res.status(400).json({ message: "Missing review. Provide ?review=..." });
  }

  const username = req.session.authorization.username;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: `No book found for ISBN ${isbn}` });
  }

  if (!book.reviews) book.reviews = {};
  const isUpdate = !!book.reviews[username];

  book.reviews[username] = reviewText;

  return res.status(200).json({
    message: isUpdate ? "Review updated." : "Review added.",
    isbn,
    reviews: book.reviews
  });
});

// ----------------- Task 9: Delete Review -----------------
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const { isbn } = req.params;

  if (!req.session?.authorization?.username) {
    return res.status(401).json({ message: "Login required." });
    }
  const username = req.session.authorization.username;

  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: `No book found for ISBN ${isbn}` });
  }

  if (!book.reviews || !book.reviews[username]) {
    return res.status(404).json({ message: "No review by this user to delete." });
  }

  delete book.reviews[username];

  return res.status(200).json({
    message: "Your review was deleted.",
    isbn,
    reviews: book.reviews
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
