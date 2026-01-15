/**
 * books.router.js
 * Defines routes for:
 * - GET '/'           → List books with optional filters/sort
 * - GET '/add-book'   → Render add-book form
 * - POST '/add-book'  → Create a new book
 * - GET '/book/:id'   → Book detail (cover, author, description, avg rating, reviews)
 * - POST '/book/:id/rate'   → Add a rating (1–5)
 * - POST '/book/:id/review' → Add a text review
 * - POST '/book/:id/delete' → Delete a book (cascade removes children)
 */

const express = require('express');
const router = express.Router();
const db = require('../models/db');

// Book Listing Page (with filters and add book)
router.get('/', (req, res) => {
  const filter = {
    title: req.query.title,
    minRating: req.query.minRating,
    order: req.query.order  // 'asc' or 'desc'
  };
  db.getAllBooks(filter, (err, results) => {
    if (err) throw err;
    res.render('main', { books: results, query: req.query });
  });
});

// Add Book Page (GET)
router.get('/add-book', (req, res) => {
  res.render('add-book');
});

// Add Book (POST)
router.post('/add-book', (req, res) => {
  const { title, author, image_link, description } = req.body;
  db.addBook(title, author, image_link, description, (err) => {
    if (err) throw err;
    res.redirect('/');
  });
});

// Book Review Description Page
router.get('/book/:id', (req, res) => {
  db.getBookById(req.params.id, (err, data) => {
    if (err) throw err;
    if (!data.book) return res.status(404).send('Book not found');
    res.render('book-detail', { book: data.book, reviews: data.reviews });
  });
});

// Add Rating (POST)
router.post('/book/:id/rate', (req, res) => {
  const { rating } = req.body;
  db.addRating(req.params.id, rating, (err) => {
    if (err) throw err;
    res.redirect(`/book/${req.params.id}`);
  });
});

// Add Review (POST)
router.post('/book/:id/review', (req, res) => {
  const { review_text } = req.body;
  db.addReview(req.params.id, review_text, (err) => {
    if (err) throw err;
    res.redirect(`/book/${req.params.id}`);
  });
});

// Delete Book (POST)
router.post('/book/:id/delete', (req, res) => {
  db.deleteBook(req.params.id, (err) => {
    if (err) throw err;
    res.redirect('/');
  });
});

module.exports = router;