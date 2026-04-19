import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import prisma from '@/lib/prisma';

// PIB RSS Feed URL
const PIB_RSS_URL = 'https://pib.gov.in/RSS/Feed.aspx?FeedId=1022';

interface ScrapedArticle {
  title: string;
  content: string;
  link: string;
  pubDate: string;
  source: 'PIB' | 'SUJAS';
}

async function scrapePIB(): Promise<ScrapedArticle[]> {
  try {
    const response = await axios.get(PIB_RSS_URL);
    const $ = cheerio.load(response.data, { xmlMode: true });
    const articles: ScrapedArticle[] = [];

    $('item').each((_, element) => {
      const title = $(element).find('title').text();
      const link = $(element).find('link').text();
      const pubDate = $(element).find('pubDate').text();
      const description = $(element).find('description').text();

      articles.push({
        title,
        content: description,
        link,
        pubDate,
        source: 'PIB',
      });
    });

    return articles;
  } catch (error) {
    console.error('Error scraping PIB:', error);
    return [];
  }
}

// Note: SUJAS scraping would require PDF parsing
// For production, consider using external APIs like:
// - Google Cloud Vision API
// - PDF.co API
// - AWS Textract
async function scrapeSUJAS(): Promise<ScrapedArticle[]> {
  // Placeholder for SUJAS scraping implementation
  // This would involve:
  // 1. Fetching the latest PDF from DIPR website
  // 2. Extracting text using OCR/PDF parsing service
  // 3. Structuring the content into articles
  
  console.log('SUJAS scraping not yet implemented - requires PDF parsing service');
  return [];
}

async function processArticleWithAI(articleId: string, text: string, title: string) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/ai/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        articleId,
        text,
        title,
      }),
    });

    return response.json();
  } catch (error) {
    console.error('Error processing article with AI:', error);
    return null;
  }
}

export async function GET(request: Request) {
  // Verify cron secret for security
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const results = {
    pib: { scraped: 0, saved: 0, processed: 0 },
    sujas: { scraped: 0, saved: 0, processed: 0 },
    errors: [] as string[],
  };

  try {
    // Scrape PIB
    const pibArticles = await scrapePIB();
    results.pib.scraped = pibArticles.length;

    for (const article of pibArticles) {
      try {
        // Check if article already exists
        const existing = await prisma.article.findFirst({
          where: {
            title: article.title,
            source: 'PIB',
          },
        });

        if (existing) continue;

        // Create article
        const savedArticle = await prisma.article.create({
          data: {
            source: 'PIB',
            title: article.title,
            originalText: article.content,
            summaryPoints: [],
            syllabusTags: [],
            datePublished: new Date(article.pubDate),
          },
        });

        results.pib.saved++;

        // Process with AI
        await processArticleWithAI(savedArticle.id, article.content, article.title);
        results.pib.processed++;
      } catch (error) {
        results.errors.push(`PIB article error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Scrape SUJAS
    const sujasArticles = await scrapeSUJAS();
    results.sujas.scraped = sujasArticles.length;

    for (const article of sujasArticles) {
      try {
        const existing = await prisma.article.findFirst({
          where: {
            title: article.title,
            source: 'SUJAS',
          },
        });

        if (existing) continue;

        const savedArticle = await prisma.article.create({
          data: {
            source: 'SUJAS',
            title: article.title,
            originalText: article.content,
            summaryPoints: [],
            syllabusTags: [],
            datePublished: new Date(article.pubDate),
          },
        });

        results.sujas.saved++;

        await processArticleWithAI(savedArticle.id, article.content, article.title);
        results.sujas.processed++;
      } catch (error) {
        results.errors.push(`SUJAS article error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Scraping completed',
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json(
      { 
        error: 'Scraping failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        results 
      },
      { status: 500 }
    );
  }
}
