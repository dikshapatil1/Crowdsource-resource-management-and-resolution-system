import { NextResponse } from 'next/server';
import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';

// Define a schema for the report data including server-generated fields
const reportSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  submittedBy: z.string().email(),
  createdAt: z.date(),
});

// Infer the Report type from the schema
type Report = z.infer<typeof reportSchema>;

// Define the path to our JSON database file
const dataFilePath = path.join(process.cwd(), 'data', 'reports.json');

// Helper function to ensure the data directory and file exist
async function ensureDbFile() {
  try {
    await fs.access(dataFilePath);
  } catch {
    // File doesn't exist, so create the directory and an empty file
    await fs.mkdir(path.dirname(dataFilePath), { recursive: true });
    await fs.writeFile(dataFilePath, JSON.stringify([]));
  }
}

// This object now interacts with the filesystem.
// NOTE: Using a JSON file as a database can lead to race conditions
// if multiple requests try to write to the file at the same time.
// For a production application, a more robust database solution is recommended.
const db = {
  async saveReport(newReportData: Omit<Report, 'id' | 'createdAt'>): Promise<Report> {
    await ensureDbFile();
    const reports: Report[] = await this.getReports();

    const reportToSave: Report = {
      ...newReportData,
      id: Date.now(),
      createdAt: new Date(),
    };

    reports.push(reportToSave);

    await fs.writeFile(dataFilePath, JSON.stringify(reports, null, 2));
    console.log('Saved report to reports.json');
    return reportToSave;
  },
  async getReports(): Promise<Report[]> {
    await ensureDbFile();
    try {
      const fileContents = await fs.readFile(dataFilePath, 'utf8');
      // If the file is empty, return an empty array to prevent JSON.parse from throwing
      if (!fileContents) {
        return [];
      }
      return JSON.parse(fileContents);
    } catch (error) {
      console.error('Error reading or parsing reports.json:', error);
      // If the file is corrupted or unreadable, return an empty array
      return [];
    }
  },
};

const reportFormSchema = z.object({
  title: z.string(),
  description: z.string(),
  submittedBy: z.string().email(),
});

// Handle POST requests to /api/reports
export async function POST(request: Request) {
  try {
    const json = await request.json();
    console.log('API received data:', json);

    // Validate the incoming data
    const parsedData = reportFormSchema.safeParse(json);

    if (!parsedData.success) {
      return NextResponse.json(
        { message: 'Invalid data provided.', errors: parsedData.error.errors },
        { status: 400 }
      );
    }

    // Save to your database
    const newReport = await db.saveReport(parsedData.data);

    return NextResponse.json(newReport, { status: 201 });
  } catch (error) {
    console.error('API Error:', error);
    let message = 'An unknown error occurred.';
    if (error instanceof Error) {
      message = error.message;
    }
    return NextResponse.json({ message }, { status: 500 });
  }
}

// Handle GET requests to /api/reports
export async function GET() {
    try {
        const reports = await db.getReports();
        return NextResponse.json(reports);
    } catch (error) {
        console.error('API Error:', error);
        let message = 'An unknown error occurred.';
        if (error instanceof Error) {
          message = error.message;
        }
        return NextResponse.json({ message }, { status: 500 });
    }
}