'use client';

import { useState } from 'react';

interface MCQ {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation: string;
}

interface MCQPlayerProps {
  mcqs: MCQ[];
}

export default function MCQPlayer({ mcqs }: MCQPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const currentMCQ = mcqs[currentIndex];

  if (!currentMCQ) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 text-center">
        <p className="text-gray-500">No MCQs available</p>
      </div>
    );
  }

  const handleAnswerSelect = (answer: string) => {
    if (selectedAnswer) return; // Prevent changing answer
    
    setSelectedAnswer(answer);
    setShowExplanation(true);
    
    if (answer === currentMCQ.correctAnswer) {
      setScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }));
    } else {
      setScore(prev => ({ ...prev, total: prev.total + 1 }));
    }
  };

  const handleNext = () => {
    if (currentIndex < mcqs.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore({ correct: 0, total: 0 });
  };

  const getOptionStyle = (option: string) => {
    const baseStyle = "w-full p-4 text-left rounded-lg border-2 transition-all duration-200";
    
    if (!selectedAnswer) {
      return `${baseStyle} border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer`;
    }
    
    if (option === currentMCQ.correctAnswer) {
      return `${baseStyle} border-green-500 bg-green-50 text-green-800`;
    }
    
    if (option === selectedAnswer && option !== currentMCQ.correctAnswer) {
      return `${baseStyle} border-red-500 bg-red-50 text-red-800`;
    }
    
    return `${baseStyle} border-gray-200 opacity-50`;
  };

  const options = [
    { key: 'A', value: currentMCQ.optionA },
    { key: 'B', value: currentMCQ.optionB },
    { key: 'C', value: currentMCQ.optionC },
    { key: 'D', value: currentMCQ.optionD },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* Progress */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-sm text-gray-500">
          Question {currentIndex + 1} of {mcqs.length}
        </span>
        <span className="text-sm font-medium text-blue-600">
          Score: {score.correct}/{score.total}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / mcqs.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {currentMCQ.question}
      </h3>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {options.map((option) => (
          <button
            key={option.key}
            onClick={() => handleAnswerSelect(option.key)}
            disabled={!!selectedAnswer}
            className={getOptionStyle(option.key)}
          >
            <span className="font-medium mr-2">{option.key}.</span>
            {option.value}
          </button>
        ))}
      </div>

      {/* Explanation */}
      {showExplanation && (
        <div className={`p-4 rounded-lg mb-6 ${
          selectedAnswer === currentMCQ.correctAnswer 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <p className={`font-medium mb-2 ${
            selectedAnswer === currentMCQ.correctAnswer ? 'text-green-800' : 'text-red-800'
          }`}>
            {selectedAnswer === currentMCQ.correctAnswer ? ' Correct!' : ' Incorrect!'}
          </p>
          <p className="text-gray-700">{currentMCQ.explanation}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        
        {currentIndex === mcqs.length - 1 && selectedAnswer ? (
          <button
            onClick={handleRestart}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Restart Quiz
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={!selectedAnswer || currentIndex === mcqs.length - 1}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
