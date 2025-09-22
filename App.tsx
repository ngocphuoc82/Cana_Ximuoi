
import React, { useState, useCallback } from 'react';
import HomeScreen from './components/HomeScreen';
import LessonScreen from './components/LessonScreen';
import QuizScreen from './components/QuizScreen';
import { AppView, Lesson } from './types';
import { lessons } from './data/lessons';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.Home);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const handleSelectLesson = useCallback((lesson: Lesson) => {
    setSelectedLesson(lesson);
    setCurrentView(AppView.Lesson);
  }, []);

  const handleGoHome = useCallback(() => {
    setSelectedLesson(null);
    setCurrentView(AppView.Home);
  }, []);
  
  const handleStartQuiz = useCallback((lesson: Lesson) => {
    setSelectedLesson(lesson);
    setCurrentView(AppView.Quiz);
  }, []);

  const handleGoToNextLesson = useCallback(() => {
    if (!selectedLesson) return;
    const currentIndex = lessons.findIndex(l => l.id === selectedLesson.id);
    if (currentIndex !== -1 && currentIndex < lessons.length - 1) {
        const nextLesson = lessons[currentIndex + 1];
        handleSelectLesson(nextLesson);
    }
  }, [selectedLesson, handleSelectLesson]);


  const renderView = () => {
    const isLastLesson = selectedLesson ? selectedLesson.id === lessons[lessons.length - 1].id : false;
    
    switch (currentView) {
      case AppView.Lesson:
        return selectedLesson && (
            <LessonScreen 
                lesson={selectedLesson} 
                onGoHome={handleGoHome} 
                onStartQuiz={handleStartQuiz}
                onGoToNextLesson={handleGoToNextLesson}
                isLastLesson={isLastLesson}
            />
        );
      case AppView.Quiz:
        return selectedLesson && (
            <QuizScreen 
                lesson={selectedLesson} 
                onGoHome={handleGoHome}
                onGoToNextLesson={handleGoToNextLesson}
                isLastLesson={isLastLesson}
            />
        );
      case AppView.Home:
      default:
        return <HomeScreen lessons={lessons} onSelectLesson={handleSelectLesson} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans">
      <main className="container mx-auto p-4 md:p-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
