import { NextResponse } from 'next/server';
import openai from '@/lib/openai';
import prisma from '@/lib/prisma';

interface ProcessRequest {
  articleId: string;
  text: string;
  title: string;
}

export async function POST(request: Request) {
  try {
    const { articleId, text, title }: ProcessRequest = await request.json();

    // Generate summary points
    const summaryResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating concise, exam-focused summaries for RAS/UPSC preparation. Extract key points that would be relevant for competitive exams.',
        },
        {
          role: 'user',
          content: `Summarize the following article into 5-7 bullet points for competitive exam preparation. Each point should be concise and fact-focused.\n\nTitle: ${title}\n\nArticle: ${text}`,
        },
      ],
    });

    const summaryText = summaryResponse.choices[0].message.content || '';
    const summaryPoints = summaryText
      .split('\n')
      .filter((line) => line.trim().startsWith('') || line.trim().startsWith(''))
      .map((line) => line.replace(/^[*\-]\s*/, '').trim())
      .filter((line) => line.length > 0);

    // Generate syllabus tags
    const tagsResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at categorizing content for RAS/UPSC syllabus. Return only a JSON array of relevant syllabus tags.',
        },
        {
          role: 'user',
          content: `Categorize this article into RAS/UPSC syllabus topics. Return ONLY a JSON array of 2-4 relevant tags (e.g., ["Economy", "Schemes", "Governance", "Rajasthan", "Environment", "Science", "Polity", "History", "Geography"]).\n\nTitle: ${title}\n\nArticle: ${text}`,
        },
      ],
      response_format: { type: 'json_object' },
    });

    const tagsData = JSON.parse(tagsResponse.choices[0].message.content || '{"tags":[]}');
    const syllabusTags = tagsData.tags || tagsData.topics || [];

    // Generate mind map JSON
    const mindMapResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating mind maps for competitive exam preparation. Return a valid JSON object with nodes and edges arrays for React Flow library.',
        },
        {
          role: 'user',
          content: `Create a mind map JSON for this article. The JSON must have two arrays: "nodes" and "edges". 
          
Each node must have: { "id": "unique-id", "position": { "x": number, "y": number }, "data": { "label": "Node Label" }, "type": "default" }
Each edge must have: { "id": "e-source-target", "source": "source-node-id", "target": "target-node-id" }

Create a hierarchical mind map with the main topic in the center (position: {x: 250, y: 0}) and subtopics branching out.
Return ONLY the JSON object, no markdown formatting.

Title: ${title}

Article: ${text}`,
        },
      ],
      response_format: { type: 'json_object' },
    });

    const mindMapData = JSON.parse(mindMapResponse.choices[0].message.content || '{"nodes":[],"edges":[]}');

    // Generate MCQs
    const mcqResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating multiple choice questions for competitive exams. Return a JSON array of MCQs.',
        },
        {
          role: 'user',
          content: `Create 3 multiple choice questions from this article for RAS/UPSC preparation. Each MCQ should have:
- question: the question text
- options: object with keys "A", "B", "C", "D" containing option text
- correctAnswer: the correct option letter ("A", "B", "C", or "D")
- explanation: brief explanation of the correct answer

Return ONLY a JSON object with an "mcqs" array. No markdown formatting.

Title: ${title}

Article: ${text}`,
        },
      ],
      response_format: { type: 'json_object' },
    });

    const mcqData = JSON.parse(mcqResponse.choices[0].message.content || '{"mcqs":[]}');

    // Update article with AI-generated content
    const updatedArticle = await prisma.article.update({
      where: { id: articleId },
      data: {
        summaryPoints,
        syllabusTags,
        mindMapData,
      },
    });

    // Create MCQs
    if (mcqData.mcqs && Array.isArray(mcqData.mcqs)) {
      for (const mcq of mcqData.mcqs) {
        await prisma.mCQ.create({
          data: {
            articleId,
            question: mcq.question,
            optionA: mcq.options.A,
            optionB: mcq.options.B,
            optionC: mcq.options.C,
            optionD: mcq.options.D,
            correctAnswer: mcq.correctAnswer,
            explanation: mcq.explanation,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      article: updatedArticle,
      mcqsCreated: mcqData.mcqs?.length || 0,
    });
  } catch (error) {
    console.error('Error processing article with AI:', error);
    return NextResponse.json(
      { error: 'Failed to process article', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
