import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  loginSchema, 
  registerSchema, 
  insertProductSchema,
  insertOrderSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Un utilisateur avec cet email existe déjà" });
      }
      
      const { confirmPassword, ...userToCreate } = userData;
      const user = await storage.createUser(userToCreate);
      
      // Don't send password in response
      const { password, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: error.errors });
      }
      res.status(500).json({ message: "Erreur lors de la création du compte" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const credentials = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(credentials.email);
      if (!user || user.password !== credentials.password) {
        return res.status(401).json({ message: "Email ou mot de passe incorrect" });
      }
      
      // Don't send password in response
      const { password, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: error.errors });
      }
      res.status(500).json({ message: "Erreur lors de la connexion" });
    }
  });

  // Products routes
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la récupération des produits" });
    }
  });

  app.get("/api/products/featured", async (req, res) => {
    try {
      const products = await storage.getFeaturedProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la récupération des produits vedettes" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Produit non trouvé" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la récupération du produit" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: error.errors });
      }
      res.status(500).json({ message: "Erreur lors de la création du produit" });
    }
  });

  // Orders routes
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(orderData);
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Données invalides", errors: error.errors });
      }
      res.status(500).json({ message: "Erreur lors de la création de la commande" });
    }
  });

  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la récupération des commandes" });
    }
  });

  // Lottery routes
  app.post("/api/lottery/play", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "ID utilisateur requis" });
      }

      // Generate lottery result with correct probabilities
      const random = Math.random();
      let prizeAmount: number;
      let isWinner: boolean;

      if (random <= 0.70) {
        // 70% chance: 100-475 XAF
        prizeAmount = Math.floor(Math.random() * (475 - 100 + 1)) + 100;
        isWinner = true;
      } else if (random <= 0.95) {
        // 25% chance: 475-600 XAF  
        prizeAmount = Math.floor(Math.random() * (600 - 475 + 1)) + 475;
        isWinner = true;
      } else {
        // 5% chance: 700-1000 XAF
        prizeAmount = Math.floor(Math.random() * (1000 - 700 + 1)) + 700;
        isWinner = true;
      }

      const ticketNumber = `LT${Date.now()}${Math.floor(Math.random() * 1000)}`;
      
      const ticket = await storage.createLotteryTicket({
        userId,
        ticketNumber,
        prizeAmount: prizeAmount.toString(),
        isWinner,
      });

      // Update user balance if winner
      if (isWinner) {
        const user = await storage.getUser(userId);
        if (user) {
          const currentBalance = parseFloat(user.balance || "0");
          await storage.updateUser(userId, {
            balance: (currentBalance + prizeAmount).toString()
          });
        }
      }

      res.json(ticket);
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la création du ticket de loterie" });
    }
  });

  app.get("/api/lottery/stats", async (req, res) => {
    try {
      const stats = await storage.getLotteryStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la récupération des statistiques" });
    }
  });

  app.get("/api/lottery/winners", async (req, res) => {
    try {
      const winners = await storage.getRecentWinners(10);
      
      // Get user details for winners
      const winnersWithUsers = await Promise.all(
        winners.map(async (ticket) => {
          const user = await storage.getUser(ticket.userId);
          return {
            ...ticket,
            userName: user ? user.name : "Utilisateur",
          };
        })
      );
      
      res.json(winnersWithUsers);
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la récupération des gagnants" });
    }
  });

  // Admin routes
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { password } = req.body;
      
      // Simple admin authentication - in production, this should be more secure
      if (password === "admin123") {
        res.json({ success: true, message: "Connexion admin réussie" });
      } else {
        res.status(401).json({ message: "Mot de passe administrateur incorrect" });
      }
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la connexion admin" });
    }
  });

  app.get("/api/admin/dashboard", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      const products = await storage.getAllProducts();
      const lotteryStats = await storage.getLotteryStats();
      const users = Array.from((storage as any).users.values());

      const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total), 0);

      res.json({
        totalOrders: orders.length,
        totalRevenue: totalRevenue.toString(),
        totalUsers: users.length,
        totalProducts: products.length,
        lotteryStats,
        recentOrders: orders.slice(0, 10),
      });
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la récupération des données admin" });
    }
  });

  // Seller contact route
  app.post("/api/seller/contact", async (req, res) => {
    try {
      const { name, email, phone, productType, description } = req.body;
      
      // In a real application, this would send an email or WhatsApp message
      // For now, we'll just return success
      console.log("Nouvelle demande vendeur:", { name, email, phone, productType, description });
      
      res.json({ 
        message: "Votre demande a été envoyée avec succès. Nous vous contacterons bientôt.",
        whatsappUrl: `https://wa.me/237000000000?text=Bonjour, je suis ${name} et je souhaite devenir vendeur sur ShopLoto. Email: ${email}, Téléphone: ${phone}`
      });
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de l'envoi de la demande" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
