'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import MindMapViewer from '@/components/MindMapViewer';
import Link from 'next/link';

interface Article {
  id: string;
  title: string;
  source: string;
  mindMapData: {
    nodes: Array<{ id: string; position: { x: number; y: number }; data: { label: string }; type?: string }>;
    edges: Array<{ id: string; source: string; target: string }>;
  } | null;
}

export default function MindMapPage() {
  const params = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArticle();
  }, [params.articleId]);

  const fetchArticle = async () => {
    try {
      const response = await fetch(`/api/articles`);
      const data = await response.json();
      const foundArticle = data.articles?.find((a: Article) => a.id === params.articleId);
      setArticle(foundArticle || null);
    } catch (error) {
      console.error('Error fetching article:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
        <p className="text-gray-500 text-lg mb-4">Article not found</p>
        <Link href="/dashboard" className="text-blue-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const nodes = article.mindMapData?.nodes || [];
  const edges = article.mindMapData?.edges || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/dashboard" className="text-blue-600 hover:underline mb-4 inline-block">
            &larr; Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">{article.title}</h1>
          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
            article.source === 'PIB' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
          }`}>
            {article.source}
          </span>
        </div>

        {/* Mind Map */}
        {nodes.length > 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Mind Map</h2>
            <MindMapViewer initialNodes={nodes} initialEdges={edges} />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <p className="text-gray-500">Mind map not available for this article</p>
          </div>
        )}
      </div>
    </div>
  );
}
