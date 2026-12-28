import { http, HttpResponse } from 'msw'
import books from '../data/books.json'

export const bookHandlers = [
  http.get('/api/books', () => {
    return HttpResponse.json(books)
  }),

  http.get('/api/books/:id', ({ params }) => {
    const book = books.find(b => b.id === Number(params.id))
    if (book) return HttpResponse.json(book)
    return HttpResponse.json({ message: 'Book not found' }, { status: 404 })
  })
]
