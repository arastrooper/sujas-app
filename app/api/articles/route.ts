import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const source = searchParams.get('source'); // "PIB" or "SUJAS"
  const date = searchParams.get('date'); // YYYY-MM-DD format
  const tag = searchParams.get('tag'); // syllabus tag filter

  try {
    const where: Record<string, unknown> = {};
    
    if (source) {
      where.source = source;
    }
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      where.datePublished = {
        gte: startDate,
        lt: endDate,
      };
    }
    
    if (tag) {
      where.syllabusTags = {
        has: tag,
      };
    }

    const articles = await prisma.article.findMany({
      where,
      include: {
        mcqs: true,
      },
      orderBy: {
        datePublished: 'desc',
      },
    });

    return NextResponse.json({ articles });
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { source, title, originalText, summaryPoints, syllabusTags, mindMapData, datePublished } = body;

    const article = await prisma.article.create({
      data: {
        source,
        title,
        originalText,
        summaryPoints,
        syllabusTags,
        mindMapData,
        datePublished: new Date(datePublished),
      },
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    console.error('Error creating article:', error);
    return NextResponse.json(
      { error: 'Failed to create article' },
      { status: 500 }
    );
  }
}
