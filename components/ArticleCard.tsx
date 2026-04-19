'use client';

import Link from 'next/link';

interface Article {
  id: string;
  source: string;
  title: string;
  summaryPoints: string[];
  syllabusTags: string[];
  datePublished: string;
  mcqs: { id: string }[];
}

interface ArticleCardProps {
  article: Article;
}

export default function ArticleCard({ article }: ArticleCardProps) {
  const formattedDate = new Date(article.datePublished).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <div className="p-6">
        {/* Source Badge */}
        <div className="flex items-center justify-between mb-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            article.source === 'PIB' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-purple-100 text-purple-800'
          }`}>
            {article.source}
          </span>
          <span className="text-sm text-gray-500">{formattedDate}</span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2">
          {article.title}
        </h3>

        {/* Summary Points */}
        {article.summaryPoints.length > 0 && (
          <ul className="mb-4 space-y-1">
            {article.summaryPoints.slice(0, 3).map((point, index) => (
              <li key={index} className="text-sm text-gray-600 flex items-start">
                <span className="mr-2 text-blue-500"></span>
                <span className="line-clamp-1">{point}</span>
              </li>
            ))}
            {article.summaryPoints.length > 3 && (
              <li className="text-sm text-gray-400">
                +{article.summaryPoints.length - 3} more points
              </li>
            )}
          </ul>
        )}

        {/* Tags */}
        {article.syllabusTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {article.syllabusTags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex gap-2">
            {article.mcqs.length > 0 && (
              <span className="text-xs text-gray-500 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                {article.mcqs.length} MCQs
              </span>
            )}
          </div>
          <Link
            href={`/mindmap/${article.id}`}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
          >
            View Mind Map
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
