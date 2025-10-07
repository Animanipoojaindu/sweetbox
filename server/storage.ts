import { type User, type InsertUser, type Box, type InsertBox, type Sweet, type InsertSweet, type CustomBox, type InsertCustomBox } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Box operations
  getAllBoxes(): Promise<Box[]>;
  getBox(id: string): Promise<Box | undefined>;
  createBox(box: InsertBox): Promise<Box>;

  // Sweet operations
  getAllSweets(): Promise<Sweet[]>;
  getSweet(id: string): Promise<Sweet | undefined>;
  getSweetsByCategory(category: string): Promise<Sweet[]>;
  createSweet(sweet: InsertSweet): Promise<Sweet>;

  // Custom box operations
  createCustomBox(customBox: InsertCustomBox): Promise<CustomBox>;
  getCustomBox(id: string): Promise<CustomBox | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private boxes: Map<string, Box>;
  private sweets: Map<string, Sweet>;
  private customBoxes: Map<string, CustomBox>;

  constructor() {
    this.users = new Map();
    this.boxes = new Map();
    this.sweets = new Map();
    this.customBoxes = new Map();

    // Initialize with sample data
    this.initializeData();
  }

  private initializeData() {
    // Initialize boxes
    const boxData: Box[] = [
      {
        id: '1',
        name: 'Small Premium Box',
        description: 'Perfect for small gatherings',
        price: '150',
        capacity: 500,
        sections: 4,
        imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400',
        isPopular: false,
        isAiPick: true,
        isPremium: false,
      },
      {
        id: '2',
        name: 'Medium Deluxe Box',
        description: 'Most popular choice',
        price: '250',
        capacity: 1000,
        sections: 6,
        imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400',
        isPopular: true,
        isAiPick: false,
        isPremium: false,
      },
      {
        id: '3',
        name: 'Large Royal Box',
        description: 'For grand celebrations',
        price: '400',
        capacity: 2000,
        sections: 9,
        imageUrl: 'https://pixabay.com/get/g0e0bdc70c36d387f7e59eab76fb7f67b28dfbe6632a563021731f09d636ebb0c52a6e550844a9c661841006b904bb85e3f6dc4bee6d9e255319d192861936221_1280.jpg',
        isPopular: false,
        isAiPick: false,
        isPremium: true,
      },
      {
        id: '4',
        name: 'Family Pack Box',
        description: 'Value for families',
        price: '350',
        capacity: 1500,
        sections: 8,
        imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400',
        isPopular: false,
        isAiPick: false,
        isPremium: false,
      },
      {
        id: '5',
        name: 'Festive Special Box',
        description: 'Limited edition design',
        price: '200',
        capacity: 750,
        sections: 5,
        imageUrl: 'https://pixabay.com/get/g6e1fa79185d132c234bff4a0a20fbd75d2e554a6f63c52b40fabd22c688a5fbb270aa4944202c3c049336093922cc700e27d52760fab6dd2cd2a28556462107e_1280.jpg',
        isPopular: false,
        isAiPick: false,
        isPremium: false,
      },
      {
        id: '6',
        name: 'Executive Gift Box',
        description: 'Professional gifting',
        price: '180',
        capacity: 600,
        sections: 4,
        imageUrl: 'https://images.unsplash.com/photo-1607478900766-efe13248b125?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400',
        isPopular: false,
        isAiPick: false,
        isPremium: false,
      },
    ];

    boxData.forEach(box => this.boxes.set(box.id, box));

    // Initialize sweets
    const sweetData: Sweet[] = [
      {
        id: 'gulab-jamun',
        name: 'Gulab Jamun',
        description: 'Milk-based classic',
        category: 'milk-based',
        pricePerWeight: '50',
        pricePerPiece: '25',
        weightPerPiece: 40,
        imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
        isPopular: true,
        isAiPick: false,
        isPremium: false,
      },
      {
        id: 'rasgulla',
        name: 'Rasgulla',
        description: 'Bengal special',
        category: 'milk-based',
        pricePerWeight: '45',
        pricePerPiece: '20',
        weightPerPiece: 35,
        imageUrl: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
        isPopular: false,
        isAiPick: true,
        isPremium: false,
      },
      {
        id: 'kaju-katli',
        name: 'Kaju Katli',
        description: 'Premium cashew',
        category: 'dry-fruits',
        pricePerWeight: '80',
        pricePerPiece: '30',
        weightPerPiece: 25,
        imageUrl: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
        isPopular: false,
        isAiPick: false,
        isPremium: true,
      },
      {
        id: 'barfi',
        name: 'Barfi Assorted',
        description: 'Traditional favorite',
        category: 'traditional',
        pricePerWeight: '60',
        pricePerPiece: '28',
        weightPerPiece: 30,
        imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
        isPopular: false,
        isAiPick: false,
        isPremium: false,
      },
      {
        id: 'jalebi',
        name: 'Jalebi',
        description: 'Crispy & sweet',
        category: 'traditional',
        pricePerWeight: '40',
        pricePerPiece: '18',
        weightPerPiece: 30,
        imageUrl: 'https://pixabay.com/get/gf175de537e6912419d1f61347416498c966b67ba696f56b4d50829ea63e9f0b2716647f8f993847ab480754a611a98f36011b8d3b23106a8c551dbbac67f051a_1280.jpg',
        isPopular: false,
        isAiPick: false,
        isPremium: false,
      },
      {
        id: 'ladoo',
        name: 'Besan Ladoo',
        description: 'Festive classic',
        category: 'traditional',
        pricePerWeight: '55',
        pricePerPiece: '22',
        weightPerPiece: 35,
        imageUrl: 'https://images.unsplash.com/photo-1606857521015-7f9fcf423740?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
        isPopular: false,
        isAiPick: false,
        isPremium: false,
      },
      {
        id: 'sandesh',
        name: 'Sandesh',
        description: 'Light & delicate',
        category: 'milk-based',
        pricePerWeight: '48',
        pricePerPiece: '24',
        weightPerPiece: 40,
        imageUrl: 'https://pixabay.com/get/g2aca57e801ba06d5214ead941e47840aaaab2a835b3936cc8a325332bd982dbe7d3ff90d6163a46e779e3f1e098434f32e4e976fda0b36bd1f7bfc5bd5b649b4_1280.jpg',
        isPopular: false,
        isAiPick: true,
        isPremium: false,
      },
      {
        id: 'mysore-pak',
        name: 'Mysore Pak',
        description: 'South Indian gem',
        category: 'traditional',
        pricePerWeight: '70',
        pricePerPiece: '32',
        weightPerPiece: 30,
        imageUrl: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
        isPopular: false,
        isAiPick: false,
        isPremium: true,
      },
    ];

    sweetData.forEach(sweet => this.sweets.set(sweet.id, sweet));
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Box operations
  async getAllBoxes(): Promise<Box[]> {
    return Array.from(this.boxes.values());
  }

  async getBox(id: string): Promise<Box | undefined> {
    return this.boxes.get(id);
  }

  async createBox(insertBox: InsertBox): Promise<Box> {
    const id = randomUUID();
    const box: Box = { 
      ...insertBox, 
      id,
      description: insertBox.description ?? null,
      imageUrl: insertBox.imageUrl ?? null,
      isPopular: insertBox.isPopular ?? null,
      isAiPick: insertBox.isAiPick ?? null,
      isPremium: insertBox.isPremium ?? null,
    };
    this.boxes.set(id, box);
    return box;
  }

  // Sweet operations
  async getAllSweets(): Promise<Sweet[]> {
    return Array.from(this.sweets.values());
  }

  async getSweet(id: string): Promise<Sweet | undefined> {
    return this.sweets.get(id);
  }

  async getSweetsByCategory(category: string): Promise<Sweet[]> {
    return Array.from(this.sweets.values()).filter(
      sweet => sweet.category === category
    );
  }

  async createSweet(insertSweet: InsertSweet): Promise<Sweet> {
    const id = randomUUID();
    const sweet: Sweet = { 
      ...insertSweet, 
      id,
      description: insertSweet.description ?? null,
      category: insertSweet.category ?? null,
      imageUrl: insertSweet.imageUrl ?? null,
      isPopular: insertSweet.isPopular ?? null,
      isAiPick: insertSweet.isAiPick ?? null,
      isPremium: insertSweet.isPremium ?? null,
    };
    this.sweets.set(id, sweet);
    return sweet;
  }

  // Custom box operations
  async createCustomBox(insertCustomBox: InsertCustomBox): Promise<CustomBox> {
    const id = randomUUID();
    const customBox: CustomBox = {
      ...insertCustomBox,
      id,
      userId: insertCustomBox.userId ?? null,
      aiDescription: insertCustomBox.aiDescription ?? null,
      createdAt: new Date().toISOString(),
    };
    this.customBoxes.set(id, customBox);
    return customBox;
  }

  async getCustomBox(id: string): Promise<CustomBox | undefined> {
    return this.customBoxes.get(id);
  }
}

export const storage = new MemStorage();
