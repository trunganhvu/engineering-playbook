# Vue 3 Best Practices Project

This project demonstrates Vue 3 best practices with JavaScript and Composition API.

## Features

- Vue 3 with Composition API
- Pinia for state management
- PrimeVue for UI components
- Axios for HTTP requests
- Mock Service Worker for API mocking
- Frontend best practices with API ↔ Service ↔ Store ↔ UI architecture

## Project Structure

```
vue3-project/
├── public/               # Static assets
├── src/
│   ├── assets/           # Images, fonts, etc.
│   ├── components/       # Reusable Vue components
│   ├── mocks/            # Mock Service Worker setup
│   │   ├── mockData/     # Mock data for API responses
│   ├── services/         # API services
│   ├── stores/           # Pinia stores
│   ├── views/            # Page components
│   ├── App.vue           # Root component
│   ├── main.js           # App entry point
│   └── router.js         # Vue Router configuration
├── index.html            # HTML entry point
├── package.json          # Dependencies and scripts
└── vite.config.js        # Vite configuration
```

## Architecture

This project follows the API ↔ Service ↔ Store ↔ UI architecture:

1. **API Layer**: HTTP requests using Axios (http.service.js)
2. **Service Layer**: Business logic for API communication (auth.service.js, task.service.js, etc.)
3. **Store Layer**: State management with Pinia (auth.js, task.js, user.js)
4. **UI Layer**: Vue components using the store data

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

## Mock Users

For testing, you can use these credentials:

- Admin: username: `admin`, password: `admin123`
- User: username: `user`, password: `user123`
- User: username: `johndoe`, password: `john123`
