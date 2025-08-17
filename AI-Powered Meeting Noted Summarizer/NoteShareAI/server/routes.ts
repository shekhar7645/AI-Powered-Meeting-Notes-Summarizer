import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSummarySchema, updateSummarySchema } from "@shared/schema";
import multer from "multer";
import Groq from "groq-sdk";
import nodemailer from "nodemailer";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only text files are allowed'));
    }
  }
});

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || process.env.GROQ_API_KEY_ENV_VAR || "default_key",
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || process.env.EMAIL_USER || 'default@example.com',
    pass: process.env.SMTP_PASS || process.env.EMAIL_PASS || 'default_pass'
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload transcript and generate summary
  app.post("/api/summaries", upload.single('transcript'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { customPrompt } = req.body;
      if (!customPrompt) {
        return res.status(400).json({ message: "Custom prompt is required" });
      }

      const transcript = req.file.buffer.toString('utf-8');
      const fileName = req.file.originalname;
      const fileSize = `${(req.file.size / 1024).toFixed(1)} KB`;

      // Generate AI summary using Groq
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are an AI assistant that summarizes meeting transcripts. Generate clear, well-structured summaries based on the provided instructions."
          },
          {
            role: "user",
            content: `Instructions: ${customPrompt}\n\nTranscript to summarize:\n${transcript}`
          }
        ],
        model: "llama3-8b-8192",
        temperature: 0.3,
        max_tokens: 2048,
      });

      const aiSummary = completion.choices[0]?.message?.content || "Unable to generate summary";
      
      // Generate title from first few words of transcript
      const words = transcript.trim().split(/\s+/).slice(0, 8).join(' ');
      const title = words.length > 50 ? words.substring(0, 47) + '...' : words;

      const summaryData = {
        title: title || 'Meeting Summary',
        originalTranscript: transcript,
        customPrompt,
        aiSummary,
        fileName,
        fileSize,
      };

      const validatedData = insertSummarySchema.parse(summaryData);
      const summary = await storage.createSummary(validatedData);

      res.json(summary);
    } catch (error) {
      console.error('Error generating summary:', error);
      res.status(500).json({ message: "Failed to generate summary" });
    }
  });

  // Get all summaries
  app.get("/api/summaries", async (req, res) => {
    try {
      const summaries = await storage.getAllSummaries();
      res.json(summaries);
    } catch (error) {
      console.error('Error fetching summaries:', error);
      res.status(500).json({ message: "Failed to fetch summaries" });
    }
  });

  // Get specific summary
  app.get("/api/summaries/:id", async (req, res) => {
    try {
      const summary = await storage.getSummary(req.params.id);
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }
      res.json(summary);
    } catch (error) {
      console.error('Error fetching summary:', error);
      res.status(500).json({ message: "Failed to fetch summary" });
    }
  });

  // Update summary (for edits)
  app.patch("/api/summaries/:id", async (req, res) => {
    try {
      const validatedData = updateSummarySchema.parse(req.body);
      const summary = await storage.updateSummary(req.params.id, validatedData);
      
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }
      
      res.json(summary);
    } catch (error) {
      console.error('Error updating summary:', error);
      res.status(500).json({ message: "Failed to update summary" });
    }
  });

  // Send email with summary
  app.post("/api/summaries/:id/email", async (req, res) => {
    try {
      const { recipients, subject, message } = req.body;
      
      if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
        return res.status(400).json({ message: "Recipients are required" });
      }

      const summary = await storage.getSummary(req.params.id);
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }

      const summaryContent = summary.editedSummary || summary.aiSummary;
      const emailSubject = subject || `Meeting Summary: ${summary.title}`;
      
      const htmlContent = `
        ${message ? `<p style="margin-bottom: 20px;">${message.replace(/\n/g, '<br>')}</p>` : ''}
        <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; background-color: #f9fafb;">
          <h2 style="color: #1f2937; margin-top: 0;">${summary.title}</h2>
          <div style="color: #374151; line-height: 1.6;">
            ${summaryContent.replace(/\n/g, '<br>')}
          </div>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px; margin: 0;">
            Generated on ${summary.createdAt.toLocaleDateString()} at ${summary.createdAt.toLocaleTimeString()}
          </p>
        </div>
      `;

      const mailOptions = {
        from: process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@company.com',
        to: recipients.join(', '),
        subject: emailSubject,
        html: htmlContent,
        text: `${message ? message + '\n\n' : ''}${summary.title}\n\n${summaryContent}`
      };

      await transporter.sendMail(mailOptions);
      
      res.json({ 
        message: "Email sent successfully", 
        sentCount: recipients.length 
      });
    } catch (error) {
      console.error('Error sending email:', error);
      res.status(500).json({ message: "Failed to send email" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
