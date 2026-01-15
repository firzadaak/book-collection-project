/**
 * server.js
 * Entry point for the Express application.
 * - Configures EJS views and static assets
 * - Parses JSON and URL-encoded bodies
 * - Mounts the books router at the root path
 */

const express = require('express');
const path = require('path');
const booksRouter = require('./router/books.router'); // Import the router

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Use the books router for all routes
app.use('/', booksRouter); 
// This mounts all routes defined in books.js under the root path (/)

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});