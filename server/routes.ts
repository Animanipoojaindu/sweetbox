import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateSweetRecommendations, generateProductDescription } from "./services/openai";
import { insertCustomBoxSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all boxes
  app.get("/api/boxes", async (req, res) => {
    try {
      const boxes = await storage.getAllBoxes();
      res.json(boxes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch boxes" });
    }
  });

  // Get single box
  app.get("/api/boxes/:id", async (req, res) => {
    try {
      const box = await storage.getBox(req.params.id);
      if (!box) {
        return res.status(404).json({ error: "Box not found" });
      }
      res.json(box);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch box" });
    }
  });

  // Get all sweets
  app.get("/api/sweets", async (req, res) => {
    try {
      const { category } = req.query;
      let sweets;
      
      if (category && typeof category === 'string') {
        sweets = await storage.getSweetsByCategory(category);
      } else {
        sweets = await storage.getAllSweets();
      }
      
      res.json(sweets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sweets" });
    }
  });

  // Get single sweet
  app.get("/api/sweets/:id", async (req, res) => {
    try {
      const sweet = await storage.getSweet(req.params.id);
      if (!sweet) {
        return res.status(404).json({ error: "Sweet not found" });
      }
      res.json(sweet);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sweet" });
    }
  });

  // AI Sweet Recommendations
  app.post("/api/ai/recommendations", async (req, res) => {
    try {
      const requestSchema = z.object({
        boxCapacity: z.number(),
        boxSections: z.number(),
        currentWeight: z.number(),
        selectedSweets: z.array(z.object({
          id: z.string(),
          name: z.string(),
          category: z.string(),
        })),
        availableSweets: z.array(z.object({
          id: z.string(),
          name: z.string(),
          category: z.string(),
          pricePerWeight: z.number(),
          pricePerPiece: z.number(),
          weightPerPiece: z.number(),
        })),
      });

      const validatedData = requestSchema.parse(req.body);
      const recommendations = await generateSweetRecommendations(validatedData);
      res.json({ recommendations });
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  // AI Product Description
  app.post("/api/ai/description", async (req, res) => {
    try {
      const requestSchema = z.object({
        boxName: z.string(),
        boxCapacity: z.number(),
        boxSections: z.number(),
        selectedSweets: z.array(z.object({
          name: z.string(),
          quantity: z.number(),
          unit: z.enum(['piece', 'weight']),
          category: z.string(),
          description: z.string(),
        })),
        totalWeight: z.number(),
        totalPrice: z.number(),
      });

      const validatedData = requestSchema.parse(req.body);
      const description = await generateProductDescription(validatedData);
      res.json({ description });
    } catch (error) {
      console.error("Error generating description:", error);
      res.status(500).json({ error: "Failed to generate description" });
    }
  });

  // Create custom box
  app.post("/api/custom-boxes", async (req, res) => {
    try {
      const validatedData = insertCustomBoxSchema.parse(req.body);
      const customBox = await storage.createCustomBox(validatedData);
      res.status(201).json(customBox);
    } catch (error) {
      console.error("Error creating custom box:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Get custom box
  app.get("/api/custom-boxes/:id", async (req, res) => {
    try {
      const customBox = await storage.getCustomBox(req.params.id);
      if (!customBox) {
        return res.status(404).json({ error: "Custom box not found" });
      }
      res.json(customBox);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch custom box" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
