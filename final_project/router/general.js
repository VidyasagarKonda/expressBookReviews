const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');
const API_URL = 'http://localhost:5000/api/books';

public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (username && password) {

        if (!isValid(username)) {

            users.push({
                username: username,
                password: password
            });

            return res.status(200).json({
                message: "User successfully registered. Now you can login"
            });

        } else {

            return res.status(404).json({
                message: "User already exists!"
            });

        }

    }

    return res.status(404).json({
        message: "Unable to register user."
    });
});

// Get the book list available in the shop
public_users.get('/', async (req, res) => {
    try {
        const response = await axios.get(API_URL);

        return res.status(200).json(response.data);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books",
            error: error.message
        });
    }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async (req, res) => {
    try {
        const isbn = req.params.isbn;

        const response = await axios.get(API_URL);

        const book = response.data[isbn];

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json(book);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving book by ISBN",
            error: error.message
        });
    }
});

// Get book details based on author
public_users.get('/author/:author', async (req, res) => {
    try {
        const author = req.params.author;

        const response = await axios.get(API_URL);

        const books = response.data;

        const filteredBooks = {};

        Object.keys(books).forEach((isbn) => {
            if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
                filteredBooks[isbn] = books[isbn];
            }
        });

        if (Object.keys(filteredBooks).length === 0) {
            return res.status(404).json({
                message: "No books found for this author"
            });
        }

        return res.status(200).json(filteredBooks);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books by author",
            error: error.message
        });
    }
});

// Get all books based on title
public_users.get('/title/:title', async (req, res) => {
    try {
        const title = req.params.title;

        const response = await axios.get(API_URL);

        const books = response.data;

        const filteredBooks = {};

        Object.keys(books).forEach((isbn) => {
            if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
                filteredBooks[isbn] = books[isbn];
            }
        });

        if (Object.keys(filteredBooks).length === 0) {
            return res.status(404).json({
                message: "No books found with this title"
            });
        }

        return res.status(200).json(filteredBooks);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books by title",
            error: error.message
        });
    }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).json(books[isbn].reviews);
    } else {
        return res.status(404).json({
            message: "Book not found"
        });
    }
});

module.exports.general = public_users;
