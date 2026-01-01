import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

// Initialize OpenAI client using the environment variables set by the blueprint
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // GET /api/chat - Get chat history
  app.get(api.chat.history.path, async (req, res) => {
    try {
      const messages = await storage.getMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // POST /api/chat - Send message and get response
  app.post(api.chat.send.path, async (req, res) => {
    try {
      const { content } = api.chat.send.input.parse(req.body);

      // 1. Save user message
      await storage.createMessage({
        role: "user",
        content,
      });

      // 2. Get recent history for context
      const history = await storage.getMessages();
      const messagesForAI = history.map((msg) => ({
        role: msg.role as "user" | "assistant" | "system",
        content: msg.content,
      }));

      // 3. Call OpenAI
      const completion = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are a helpful and professional AI assistant." },
          ...messagesForAI
        ],
        max_completion_tokens: 500,
      });

      const aiContent = completion.choices[0].message.content || "I couldn't generate a response.";

      // 4. Save assistant message
      const assistantMessage = await storage.createMessage({
        role: "assistant",
        content: aiContent,
      });

      // 5. Return the assistant message
      res.json(assistantMessage);

    } catch (error) {
      console.error("Error in chat endpoint:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input", details: error.errors });
      } else {
        res.status(500).json({ message: "Failed to process message" });
      }
    }
  });

  return httpServer;
}

// Seed function to populate initial data
async function seedDatabase() {
  try {
    const existing = await storage.getMessages();
    if (existing.length === 0) {
      await storage.createMessage({
        role: "assistant",
        content: "Hello! I am your professional AI assistant. How can I help you today?",
      });
    }
  } catch (err) {
    console.error("Seeding error:", err);
  }
}

seedDatabase();
