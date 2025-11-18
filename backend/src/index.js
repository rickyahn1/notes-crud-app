import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

// const keyword in Javascript creates an immutable binding - you cannot reassign a new value to the const
// variable after its initial declaration and assignment.
const app = express(); // Creates an app that handles HTTP routes.
const prisma = new PrismaClient(); // Constructs client that handles DB connections and exposes CRUD methods.

// Express app.use() function adds middleware to the application's request-processing pipeline.
app.use(cors({ origin: "http://localhost:5173" })); // Configures Cross-Origin Resource Sharing, so that browser at
                                                 // http://localhost:5173 can call your API. Without CORS, browser 
                                                 // requests will be blocked. Good for development, think more for Prod.
app.use(express.json()); // Parses JSON bodies and makes them available on req.body. This is essential for APIs that
                        // accept JSON.

// Quick way to verify server is running.
app.get("/health", (req, res) => res.json({ status: "healthy" }));

// Create re-usable validation schema with Zod:
const { z } = require("zod");

const noteSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
});

// CRUD Routes. Common patterns across endpoints are:
// Input validation, error handling, practical status codes, prisma-specific error detection
// (Prisma throws errors with code fields such as P2025 when update/delete can't find a record).

// CREATE (POST /notes)
app.post("/notes", async (req, res) => {
    try {
        const { title, content } = req.body; // Get title and content from request.

        // // Basic Validation (manual):
        // if (typeof title !== "string" || title.trim().length === 0) {
        //     return res.status(400).json({ 
        //         error: "title is required and must be a string"
        //     });
        // }

        // if (typeof content !== "string" || content.trim().length === 0) {
        //     return res.status(400).json({
        //         error: "Content is required and must be a non-empty string"
        //     });
        // }
        const validated = noteSchema.parse(req.body);

        const note = await prisma.note.create({
        data: validated,
        });

        res.json(note);
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({
                errors: err.errors
            });
        }
        next(err);
    }
});

// READ all (GET /notes)
app.get("/notes", async (req, res) => {
    try {
        const notes = await prisma.note.findMany({
            orderBy: { createdAt: "desc" },
        });
        res.json(notes);
    } catch (err) {
        console.error("GET /notes error:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

// READ one (GET /notes/:id)
app.get("/notes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "invalid id" });
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) return res.status(404).json({ error: "Not found" });
    res.json(note);
  } catch (err) {
    console.error("GET /notes/:id error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// UPDATE (PUT /notes/:id)
app.put("/notes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "invalid id" });
    const { title, content } = req.body;
    if (title != null && typeof title !== "string") {
      return res.status(400).json({ error: "title must be a string" });
    }
    const updated = await prisma.note.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(content !== undefined ? { content } : {}),
      },
    });
    res.json(updated);
  } catch (err) {
    console.error("PUT /notes/:id error:", err);
    // detect not found
    if (err?.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE (DELETE /notes/:id)
app.delete("/notes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "invalid id" });
    await prisma.note.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /notes/:id error:", err);
    if (err?.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
