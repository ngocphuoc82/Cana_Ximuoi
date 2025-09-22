
import React, { useState, useEffect, useCallback } from 'react';
import { Lesson, QuizQuestion } from '../types';
import { generateQuiz } from '../services/geminiService';
import HomeIcon from './icons/HomeIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';

interface QuizScreenProps {
  lesson: Lesson;
  onGoHome: () => void;
  onGoToNextLesson: () => void;
  isLastLesson: boolean;
}

const QuizScreen: React.FC<QuizScreenProps> = ({ lesson, onGoHome, onGoToNextLesson, isLastLesson }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const fetchQuiz = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const quizData = await generateQuiz(lesson.words);
      setQuestions(quizData);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [lesson]);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const handleAnswerSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === questions[currentQuestionIndex].answer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setIsAnswered(false);
    } else {
        // Mark quiz as finished
        setCurrentQuestionIndex(questions.length);
    }
  };

  const getButtonClass = (option: string) => {
    if (!isAnswered) {
      return 'bg-white hover:bg-slate-100';
    }
    const isCorrect = option === questions[currentQuestionIndex].answer;
    if (isCorrect) {
      return 'bg-green-200 border-green-400';
    }
    if (option === selectedAnswer && !isCorrect) {
      return 'bg-red-200 border-red-400';
    }
    return 'bg-white';
  };
  
  const isQuizFinished = currentQuestionIndex >= questions.length;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-sky-700">Kiểm tra: {lesson.vietnameseTitle}</h1>
        <button onClick={onGoHome} className="p-2 rounded-full hover:bg-slate-200 transition-colors">
            <HomeIcon className="w-6 h-6 text-slate-500" />
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8 min-h-[400px] flex flex-col">
        {loading && <div className="m-auto text-center"><div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-sky-500 mx-auto"></div><p className="mt-4 text-slate-500">AI đang tạo bài kiểm tra...</p></div>}
        {error && <div className="m-auto text-center text-red-600"><p>{error}</p><button onClick={fetchQuiz} className="mt-4 px-4 py-2 bg-sky-500 text-white rounded-lg">Thử lại</button></div>}
        
        {!loading && !error && questions.length > 0 && !isQuizFinished && (
          <>
            <div className="mb-6">
              <p className="text-sm text-slate-500">Câu hỏi {currentQuestionIndex + 1}/{questions.length}</p>
              <h2 className="text-xl md:text-2xl font-semibold mt-2">{questions[currentQuestionIndex].question}</h2>
            </div>
            <div className="flex flex-col gap-4">
              {questions[currentQuestionIndex].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={isAnswered}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-colors duration-300 ${getButtonClass(option)}`}
                >
                  {option}
                </button>
              ))}
            </div>
            {isAnswered && (
              <div className="mt-6 text-center">
                 {selectedAnswer === questions[currentQuestionIndex].answer ? (
                    <div className="flex items-center justify-center text-green-600"><CheckCircleIcon className="w-6 h-6 mr-2" /> Chính xác!</div>
                 ) : (
                    <div className="flex flex-col items-center justify-center text-red-600"><div className="flex items-center"><XCircleIcon className="w-6 h-6 mr-2" /> Sai rồi!</div> <p className="text-slate-600 mt-1">Đáp án đúng là: {questions[currentQuestionIndex].answer}</p></div>
                 )}
                <button onClick={handleNextQuestion} className="mt-4 px-8 py-3 bg-sky-500 text-white font-bold rounded-lg hover:bg-sky-600 transition-colors">
                  {currentQuestionIndex === questions.length - 1 ? 'Hoàn thành' : 'Câu tiếp theo'}
                </button>
              </div>
            )}
          </>
        )}
        
        {!loading && questions.length > 0 && isQuizFinished && (
            <div className="m-auto text-center">
                <h2 className="text-3xl font-bold text-slate-800 mb-4">Hoàn thành bài kiểm tra!</h2>
                <p className="text-xl text-slate-600">Điểm của bạn:</p>
                <p className="text-5xl font-bold text-sky-600 my-4">{score} / {questions.length}</p>
                <div className="flex flex-col sm:flex-row gap-4 mt-6 w-full max-w-sm mx-auto">
                    <button 
                        onClick={onGoHome} 
                        className="w-full px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors"
                    >
                        Quay lại trang chủ
                    </button>
                    {!isLastLesson && (
                        <button 
                            onClick={onGoToNextLesson} 
                            className="w-full px-6 py-3 bg-sky-500 text-white font-bold rounded-lg hover:bg-sky-600 transition-colors"
                        >
                            Bài học tiếp theo
                        </button>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default QuizScreen;
