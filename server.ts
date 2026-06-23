import express, { Request, Response } from 'express';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware to parse incoming JSON payload
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.url}`);
  next();
});

// ---------------------------------------------------------
// DATABASE (In-Memory Array)
// ---------------------------------------------------------
// Simulating an external database using a simple array
let users = [
  { id: 1, name: 'Yogesh', email: 'yogesh6274@gmail.com', role: 'Architect' },
  { id: 2, name: 'Eleanor', email: 'eleanor@floral-luxury.com', role: 'Concierge' }
];

// Helper to generate a new unique ID
const generateId = () => (users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1);

// ---------------------------------------------------------
// REST API ENDPOINTS
// ---------------------------------------------------------

// 1. Display all users (GET)
// Endpoint: GET /api/users
app.get('/api/users', (req: Request, res: Response) => {
  res.status(200).json({ success: true, count: users.length, data: users });
});

// 2. Display a single user (GET)
// Endpoint: GET /api/users/:id
app.get('/api/users/:id', (req: Request, res: Response): any => {
  const userId = parseInt(req.params.id, 10);
  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  res.status(200).json({ success: true, data: user });
});

// 3. Add a new user (POST)
// Endpoint: POST /api/users
app.post('/api/users', (req: Request, res: Response): any => {
  const { name, email, role } = req.body;

  // Basic validation
  if (!name || !email) {
    return res.status(400).json({ success: false, error: 'Name and email are required' });
  }

  const newUser = {
    id: generateId(),
    name,
    email,
    role: role || 'Member'
  };

  users.push(newUser);
  res.status(201).json({ success: true, data: newUser, message: 'User created successfully' });
});

// 4. Update an existing user (PUT)
// Endpoint: PUT /api/users/:id
app.put('/api/users/:id', (req: Request, res: Response): any => {
  const userId = parseInt(req.params.id, 10);
  const { name, email, role } = req.body;

  const userIndex = users.findIndex((u) => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  const updatedUser = {
    ...users[userIndex],
    name: name || users[userIndex].name,
    email: email || users[userIndex].email,
    role: role || users[userIndex].role
  };

  users[userIndex] = updatedUser;
  res.status(200).json({ success: true, data: updatedUser, message: 'User updated successfully' });
});

// 5. Delete a user (DELETE)
// Endpoint: DELETE /api/users/:id
app.delete('/api/users/:id', (req: Request, res: Response): any => {
  const userId = parseInt(req.params.id, 10);
  const userIndex = users.findIndex((u) => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  users.splice(userIndex, 1);
  res.status(200).json({ success: true, data: {}, message: 'User deleted successfully' });
});

// ---------------------------------------------------------
// VITE MIDDLEWARE & FRONTEND SERVING
// ---------------------------------------------------------
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve the built assets
    const distPath = path.join(process.cwd(), "dist", "client"); // Note: Adjust if vite builds to a different dir
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // START SERVER
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FLORAL API Server running on port ${PORT}`);
  });
}

startServer();
