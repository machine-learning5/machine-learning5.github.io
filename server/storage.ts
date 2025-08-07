import { 
  type User, 
  type InsertUser, 
  type Product, 
  type InsertProduct,
  type Order,
  type InsertOrder,
  type LotteryTicket,
  type InsertLotteryTicket,
  type LotteryStats
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Products
  getAllProducts(): Promise<Product[]>;
  getFeaturedProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Orders
  getOrdersByUser(userId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  
  // Lottery
  createLotteryTicket(ticket: InsertLotteryTicket): Promise<LotteryTicket>;
  getLotteryTicketsByUser(userId: string): Promise<LotteryTicket[]>;
  getRecentWinners(limit?: number): Promise<LotteryTicket[]>;
  getLotteryStats(): Promise<LotteryStats>;
  updateLotteryStats(stats: Partial<LotteryStats>): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private lotteryTickets: Map<string, LotteryTicket> = new Map();
  private lotteryStats: LotteryStats;

  constructor() {
    this.lotteryStats = {
      id: randomUUID(),
      totalTicketsSold: 1847,
      totalPrizesDistributed: "847500",
      totalRevenue: "276550",
      updatedAt: new Date(),
    };

    // Initialize with sample data
    this.initializeData();
  }

  private initializeData() {
    // Create sample products
    const sampleProducts: InsertProduct[] = [
      {
        name: "Accessoires Smartphone",
        description: "Coques et supports colorés pour votre téléphone",
        price: "2500",
        category: "Électronique",
        imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
        featured: true,
        inStock: true,
        sellerId: null,
      },
      {
        name: "Sneakers Tendance",
        description: "Chaussures de sport stylées et confortables",
        price: "8750",
        category: "Mode",
        imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
        featured: true,
        inStock: true,
        sellerId: null,
      },
      {
        name: "Casque Gaming",
        description: "Audio haute qualité pour une expérience immersive",
        price: "12500",
        category: "Gaming",
        imageUrl: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
        featured: true,
        inStock: true,
        sellerId: null,
      },
      {
        name: "Sac à Dos Mode",
        description: "Sacs stylés et pratiques pour le quotidien",
        price: "6200",
        category: "Mode",
        imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
        featured: true,
        inStock: true,
        sellerId: null,
      },
    ];

    for (const product of sampleProducts) {
      this.createProduct(product);
    }

    // Create admin user
    this.createUser({
      name: "Admin",
      email: "admin@shoploto.com",
      password: "admin123",
      phone: "+237000000000",
    }).then(user => {
      this.updateUser(user.id, { isAdmin: true });
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      balance: "0",
      isAdmin: false,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Product methods
  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(product => product.featured);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...insertProduct,
      id,
      createdAt: new Date(),
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Order methods
  async getOrdersByUser(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.userId === userId);
  }

  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      createdAt: new Date(),
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    
    const updatedOrder = { ...order, status };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Lottery methods
  async createLotteryTicket(insertTicket: InsertLotteryTicket): Promise<LotteryTicket> {
    const id = randomUUID();
    const ticket: LotteryTicket = {
      ...insertTicket,
      id,
      createdAt: new Date(),
    };
    this.lotteryTickets.set(id, ticket);
    
    // Update stats
    this.lotteryStats.totalTicketsSold = (this.lotteryStats.totalTicketsSold || 0) + 1;
    const currentRevenue = parseFloat(this.lotteryStats.totalRevenue || "0");
    this.lotteryStats.totalRevenue = (currentRevenue + 150).toString();
    
    if (ticket.isWinner) {
      const currentPrizes = parseFloat(this.lotteryStats.totalPrizesDistributed || "0");
      const prizeAmount = parseFloat(ticket.prizeAmount);
      this.lotteryStats.totalPrizesDistributed = (currentPrizes + prizeAmount).toString();
    }
    
    this.lotteryStats.updatedAt = new Date();
    
    return ticket;
  }

  async getLotteryTicketsByUser(userId: string): Promise<LotteryTicket[]> {
    return Array.from(this.lotteryTickets.values()).filter(ticket => ticket.userId === userId);
  }

  async getRecentWinners(limit: number = 10): Promise<LotteryTicket[]> {
    return Array.from(this.lotteryTickets.values())
      .filter(ticket => ticket.isWinner)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }

  async getLotteryStats(): Promise<LotteryStats> {
    return this.lotteryStats;
  }

  async updateLotteryStats(stats: Partial<LotteryStats>): Promise<void> {
    this.lotteryStats = { ...this.lotteryStats, ...stats, updatedAt: new Date() };
  }
}

export const storage = new MemStorage();
