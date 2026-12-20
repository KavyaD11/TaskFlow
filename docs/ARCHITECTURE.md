# TaskFlow Architecture

The application uses a React single-page frontend and an Express REST API.

1. React components collect user input and render tasks and dashboard metrics.
2. `client/src/services/api.js` sends HTTP requests using Axios.
3. Express routes map API paths to controller functions.
4. Controllers query or modify MongoDB through the Mongoose Task model.
5. JSON responses return to React, which refreshes the visible state.

MongoDB is the persistent source of truth. The browser does not use localStorage as a replacement database.

The health endpoint reports both API availability and MongoDB connectivity. The automated API integration suite starts its own `mongodb-memory-server` instance, so test data is isolated from any configured development or production database.

## Request flow

```text
Browser (React)
    |
    | Axios / HTTP JSON
    v
Express routes
    |
    v
Task controllers
    |
    v
Mongoose model
    |
    v
MongoDB
```
