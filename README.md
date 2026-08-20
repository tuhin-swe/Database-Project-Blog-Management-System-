# BlogDB Console App

A console-based blog management system built with Node.js and MySQL. Users can register,
log in, and manage their own blog posts. Admins get an additional menu to manage users and
all blogs in the system.

## Tech Stack

- Node.js
- JavaScript
- MySQL (via `mysql2`)
- `bcryptjs` for password hashing
- `readline-sync` for console input
- `dotenv` for environment configuration

## Database

Database name: `blogdb`

### `users`

| Column     | Type          | Notes                          |
|------------|---------------|---------------------------------|
| id         | INT           | Primary key, auto increment     |
| firstname  | VARCHAR(100)  |                                  |
| lastname   | VARCHAR(100)  |                                  |
| email      | VARCHAR(150)  | Unique                          |
| password   | VARCHAR(255)  | Stored as a bcrypt hash          |
| isActive   | BOOLEAN       | Default `true`                  |
| role       | VARCHAR(20)   | Default `user`                  |
| createAt   | TIMESTAMP     | Auto set on insert               |
| updateAt   | TIMESTAMP     | Auto updated on row update        |

### `blogs`

| Column     | Type          | Notes                                  |
|------------|---------------|-----------------------------------------|
| id         | INT           | Primary key, auto increment             |
| userId     | INT           | Foreign key -> `users.id`               |
| blogTitle  | VARCHAR(200)  |                                          |
| blog       | TEXT          | Blog content                            |
| category   | VARCHAR(100)  |                                          |
| createAt   | TIMESTAMP     | Auto set on insert                       |
| updateAt   | TIMESTAMP     | Auto updated on row update                |

Relationship: one user has many blogs (`blogs.userId` references `users.id`).

The full schema is in [`sql/schema.sql`](sql/schema.sql).

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a MySQL database using the provided schema:

   ```bash
   mysql -u root -p < sql/schema.sql
   ```

3. Copy `.env.example` to `.env` and fill in your MySQL credentials:

   ```bash
   cp .env.example .env
   ```

   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=blogdb
   ```

4. Run the app:

   ```bash
   npm start
   ```

### Creating an admin account

Every account registers as a normal `user`. To promote someone to admin, register the
account through the app first, then update it directly in MySQL (as specified by the
assignment, this is a manual step, not an app feature):

```sql
UPDATE users SET role = 'admin' WHERE email = 'someone@example.com';
```

## Features

### Everyone (no login required)

- **View All Blogs** — browse every blog in the system.

### Registered users (after login)

- **View Your Blogs** — lists titles of blogs you created, or "No blogs are found" if none.
- **Search Blog by ID/Title** — search across all blogs by ID or a partial title match.
- **Create Blog** — add a new blog post under your account.
- **Update Blog** — edit one of your own blogs by ID.
- **Delete Blog** — remove one of your own blogs by ID.

### Admin (after logging in with an admin account)

- **View All Users** — lists every registered user and their status/role.
- **View All Blogs** — lists every blog from every user.
- **Search Blog by ID/Title** — same search, available to admins.
- **Update User** — toggle a user's `isActive` status. Deactivated users see
  `"User is deactivated"` and cannot log in.
- **Delete User** — remove any user account.
- **Delete Blog** — remove any blog, regardless of owner.

## Usage

Run `npm start`, then follow the on-screen numbered menu. The top-level menu offers:

```
1. View All Blogs
2. Login
3. Register
4. Exit
```

Logging in routes you to either the user menu or the admin menu depending on the
account's `role`.

## Demo Video

[Watch the project demo](https://drive.google.com/file/d/1BNpE2dvcVumcnv4EF30Fgh57ROjfuuQG/view?usp=sharing)
