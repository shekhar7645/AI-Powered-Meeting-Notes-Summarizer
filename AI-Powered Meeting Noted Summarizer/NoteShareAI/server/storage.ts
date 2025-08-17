import { type User, type InsertUser, type Summary, type InsertSummary, type UpdateSummary } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createSummary(summary: InsertSummary): Promise<Summary>;
  getSummary(id: string): Promise<Summary | undefined>;
  getAllSummaries(): Promise<Summary[]>;
  updateSummary(id: string, update: UpdateSummary): Promise<Summary | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private summaries: Map<string, Summary>;

  constructor() {
    this.users = new Map();
    this.summaries = new Map();
  }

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

  async createSummary(insertSummary: InsertSummary): Promise<Summary> {
    const id = randomUUID();
    const summary: Summary = {
      ...insertSummary,
      id,
      editedSummary: null,
      createdAt: new Date(),
      fileName: insertSummary.fileName || null,
      fileSize: insertSummary.fileSize || null,
    };
    this.summaries.set(id, summary);
    return summary;
  }

  async getSummary(id: string): Promise<Summary | undefined> {
    return this.summaries.get(id);
  }

  async getAllSummaries(): Promise<Summary[]> {
    return Array.from(this.summaries.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async updateSummary(id: string, update: UpdateSummary): Promise<Summary | undefined> {
    const existing = this.summaries.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...update };
    this.summaries.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
