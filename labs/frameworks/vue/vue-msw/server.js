import express from 'express';
import cors from 'cors';
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Data
const users = [
  { id: 1, username: "admin", password: "123456", token: "fake-jwt-admin" },
  { id: 2, username: "user", password: "password", token: "fake-jwt-user" }
];

const books = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", year: 1925, genre: "Novel", pages: 218 },
  { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", year: 1960, genre: "Novel", pages: 281 },
  { id: 3, title: "1984", author: "George Orwell", year: 1949, genre: "Dystopian", pages: 328 },
  { id: 4, title: "Pride and Prejudice", author: "Jane Austen", year: 1813, genre: "Romance", pages: 432 },
  { id: 5, title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937, genre: "Fantasy", pages: 310 },
  { id: 6, title: "The Catcher in the Rye", author: "J.D. Salinger", year: 1951, genre: "Novel", pages: 234 }
];

// Routes
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({ token: user.token, username: user.username });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

app.get('/api/books', (req, res) => {
  res.json(books);
});

app.get('/api/books/:id', (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (book) {
    res.json(book);
  } else {
    res.status(404).json({ message: 'Book not found' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Mock API server running at http://localhost:${port}`);
});
