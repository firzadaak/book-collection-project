/**
 * models/db.js
 * MySQL data access layer for the Book Reviews app.
 * Exposes CRUD and read helpers:
 * - getAllBooks(filter)
 * - getBookById(id)
 * - addBook(title, author, image_link, description)
 * - addRating(bookId, rating)
 * - addReview(bookId, reviewText)
 * - deleteBook(id)
 */
const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',       // Replace with your MySQL user
  password: 'password',       // Replace with your MySQL password
  database: 'booksdb'
});

connection.connect(err => {
  if (err) throw err;
  console.log('MySQL Connected');
});

/**
 * Get all books with their average rating.
 * Uses WHERE for title text search and HAVING for minRating filter on the AVG aggregate.
 * Order is applied by `BookName` ascending/descending.
 * @param {{title?: string, minRating?: number|string, order?: 'asc'|'desc'}} filter
 * @param {(err: any, results: Array<{id:number, BookName:string, BookAuthor:string, BookImage:string, Description:string, avg_rating:number|null}>) => void} callback
 */
function getAllBooks(filter = {}, callback) {
  let query = `
    SELECT b.id, b.BookName, b.BookAuthor, b.BookImage, b.Description, AVG(r.rating) as avg_rating
    FROM book b
    LEFT JOIN rating r ON b.id = r.bookId
  `;
  let whereConditions = [];
  let havingConditions = [];
  let params = [];

  if (filter.title) {
    whereConditions.push('b.BookName LIKE ?');
    params.push(`%${filter.title}%`);
  }

  if (whereConditions.length) {
    query += ' WHERE ' + whereConditions.join(' AND ');
  }
  
  query += ' GROUP BY b.id ';

  if (filter.minRating) {
    havingConditions.push('avg_rating >= ?');
    params.push(filter.minRating);
  }

  if (havingConditions.length) {
    query += ' HAVING ' + havingConditions.join(' AND ');
  }

  if (filter.order === 'asc') {
    query += ' ORDER BY b.BookName ASC';
  } else if (filter.order === 'desc') {
    query += ' ORDER BY b.BookName DESC';
  }

  connection.query(query, params, callback);
}

/**
 * Get a single book by id, including its average rating and associated reviews.
 * @param {number|string} id
 * @param {(err: any, data: {book?: any, reviews: Array<{review:string, created_at:string}>}) => void} callback
 */
function getBookById(id, callback) {
  const bookQuery = `
    SELECT b.id, b.BookName, b.BookAuthor, b.BookImage, b.Description, AVG(r.rating) as avg_rating
    FROM book b
    LEFT JOIN rating r ON b.id = r.bookId
    WHERE b.id = ?
    GROUP BY b.id
  `;
  const reviewsQuery = 'SELECT review, created_at FROM review WHERE bookId = ?';

  connection.query(bookQuery, [id], (err, bookResults) => {
    if (err) return callback(err);
    connection.query(reviewsQuery, [id], (err, reviewResults) => {
      if (err) return callback(err);
      callback(null, { book: bookResults[0], reviews: reviewResults });
    });
  });
}

/**
 * Insert a new book.
 * @param {string} title
 * @param {string} author
 * @param {string} image_link
 * @param {string} description
 * @param {(err:any, result:any)=>void} callback
 */
function addBook(title, author, image_link, description, callback) {
  const query = 'INSERT INTO book (BookName, BookAuthor, BookImage, Description) VALUES (?, ?, ?, ?)';
  connection.query(query, [title, author, image_link, description], callback);
}

/**
 * Insert a rating for a book.
 * Expects `rating` in the range 1–5; consider validating upstream.
 * @param {number|string} bookId
 * @param {number|string} rating
 * @param {(err:any, result:any)=>void} callback
 */
function addRating(bookId, rating, callback) {
  const query = 'INSERT INTO rating (bookId, rating) VALUES (?, ?)';
  connection.query(query, [bookId, rating], callback);
}

/**
 * Insert a text review for a book.
 * @param {number|string} bookId
 * @param {string} reviewText
 * @param {(err:any, result:any)=>void} callback
 */
function addReview(bookId, reviewText, callback) {
  const query = 'INSERT INTO review (bookId, review) VALUES (?, ?)';
  connection.query(query, [bookId, reviewText], callback);
}

/**
 * Delete a book by id.
 * Child rows in `rating` and `review` are removed by ON DELETE CASCADE.
 * @param {number|string} id
 * @param {(err:any, result:any)=>void} callback
 */
function deleteBook(id, callback) {
  const query = 'DELETE FROM book WHERE id = ?';
  connection.query(query, [id], callback);
}

module.exports = {
  getAllBooks,
  getBookById,
  addBook,
  addRating,
  addReview,
  deleteBook
};