# Blog App Backend Initial Setup

This project is the starting backend setup for a Blog App using Node.js, Express, and MongoDB.

## Folder Structure

```text
blogApp/
├── config/
│   └── db.js
├── controllers/
├── middleware/
│   └── logger.js
├── models/
├── routes/
│   └── rootRoutes.js
├── app.js
├── server.js
├── .env.example
├── .gitignore
└── package.json
```

## Step-by-Step Setup Instructions

1. Open the `blogApp` folder in VS Code.
2. Initialize the project with `npm init` if you are creating it manually.
3. Install dependencies:

```bash
npm install express mongoose dotenv
npm install -D nodemon
```

4. Create a `.env` file from `.env.example` and set your own values.
5. Run the server in development mode:

```bash
npm run dev
```

6. Run the server in production mode:

```bash
npm start
```

## Basic API Check

- `GET /`

The root route returns `API is running`.

## New Endpoints (added)

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /posts` - Create post (requires Authorization header `Bearer <token>`)
- `PUT /posts/:id` - Update post (owner only)
- `DELETE /posts/:id` - Delete post (owner only)

### Postman sample (Register)

```json
{
	"name": "Aman",
	"email": "aman@example.com",
	"password": "Password123"
}
```

### Postman sample (Login)

```json
{
	"email": "aman@example.com",
	"password": "Password123"
}
```

Use the returned JWT in the `Authorization` header for protected requests:

Header: `Authorization: Bearer <token>`

Make sure to set `JWT_SECRET` in your `.env` (see `.env.example`).

### Postman sample (Create Post)

Headers: `Authorization: Bearer <token>`

```json
{
	"title": "My First Post",
	"content": "Hello blog world"
}
```
