const express = require('express');
const axios = require('axios');                  // <-- add this
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Optional: make base URL configurable (falls back to your default port)
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

/**
 * Task 6: Register a new user
 * Expects JSON body: { "username": "alice", "password": "secret" }
 */
public_users.post("/register", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  // isValid in the lab typically means "username is not already taken"
  if (!isValid(username)) {
    return res.status(409).json({ message: "Username already exists or is invalid." });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

/**
 * Task 1: Get all books (sync)
 */
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 2));
});

/**
 * Task 2: Get book details by ISBN (sync)
 */
public_users.get('/isbn/:isbn', function (req, res) {
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: `No book found for ISBN ${isbn}` });
  }
  return res.status(200).json({ isbn, ...book });
});

/**
 * Task 3: Get books by author (sync)
 */
public_users.get('/author/:author', function (req, res) {
  const { author } = req.params;
  const matches = [];

  Object.keys(books).forEach(isbn => {
    const bk = books[isbn];
    if (bk.author && bk.author.toLowerCase() === author.toLowerCase()) {
      matches.push({ isbn, ...bk });
    }
  });

  if (matches.length === 0) {
    return res.status(404).json({ message: `No books found for author "${author}"` });
  }
  return res.status(200).json(matches);
});

/**
 * Task 4: Get books by title (sync)
 */
public_users.get('/title/:title', function (req, res) {
  const { title } = req.params;
  const matches = [];

  Object.keys(books).forEach(isbn => {
    const bk = books[isbn];
    if (bk.title && bk.title.toLowerCase() === title.toLowerCase()) {
      matches.push({ isbn, ...bk });
    }
  });

  if (matches.length === 0) {
    return res.status(404).json({ message: `No books found with title "${title}"` });
  }
  return res.status(200).json(matches);
});

/**
 * Task 5: Get book reviews by ISBN (sync)
 */
public_users.get('/review/:isbn', function (req, res) {
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: `No book found for ISBN ${isbn}` });
  }
  return res.status(200).json(book.reviews || {});
});

/* ============================
   Tasks 10–13 (Axios + async/await)
   ============================ */

/** Task 10: Get all books (async/await with Axios) */
public_users.get('/async/books', async (req, res) => {
  try {
    const resp = await axios.get(`${BASE_URL}/`);
    // If your “/” route .send(JSON.stringify(...)), resp.data will be a string
    // Return as JSON consistently for nicer output in Postman
    const data = typeof resp.data === 'string' ? JSON.parse(resp.data) : resp.data;
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch books via Axios.", error: err.message });
  }
});

/** Task 11: Get book details by ISBN (async/await with Axios) */
public_users.get('/async/isbn/:isbn', async (req, res) => {
  try {
    const { isbn } = req.params;
    const resp = await axios.get(`${BASE_URL}/isbn/${isbn}`);
    return res.status(200).json(resp.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const message = err.response?.data?.message || "Failed to fetch by ISBN via Axios.";
    return res.status(status).json({ message });
  }
});

/** Task 12: Get books by author (async/await with Axios) */
public_users.get('/async/author/:author', async (req, res) => {
  try {
    const { author } = req.params;
    const resp = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return res.status(200).json(resp.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const message = err.response?.data?.message || "Failed to fetch by author via Axios.";
    return res.status(status).json({ message });
  }
});

/** Task 13: Get books by title (async/await with Axios) */
public_users.get('/async/title/:title', async (req, res) => {
  try {
    const { title } = req.params;
    const resp = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return res.status(200).json(resp.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const message = err.response?.data?.message || "Failed to fetch by title via Axios.";
    return res.status(status).json({ message });
  }
});

module.exports.general = public_users;
