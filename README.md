Simple CRUD notes app to learn full-stack development.

Goals:
* Create, Read, Update, Delete notes.
* Backend: REST API that persists notes to database.
* Frontend: React app that talks to the API.
* Local SQLite (no cloud, no docker).

Stack:
* Backend: Node.js, Express
* Database: SQLite with Prisma ORM (zero-setup file DB)
* Frontend: React (Vite) + fetch API -> Not yet implemented
* Tools: Postman/Curl/Thunder Client

Nodemon -> useful tool, watches for changes in your project's source files and restarts
        the server process automatically as soon as you save a file.

Prisma -> Prisma provides typed client, easy migration workflow.

SQLite -> SQLite requires zero infra and stores data in a file (dev.db) so I can inspect it locally.

Express -> Minimal and explicit routing/HTTP handling, good for learning request/response lifecycles.


To Run:
npm install      # install dependencies
npx prisma generate   # (optional) regenerate Prisma client if schema changes
npm run dev      # start the server with nodemon

Runs by default locally at http://localhost:4000
