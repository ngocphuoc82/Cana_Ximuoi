
import React from 'react';
import { Lesson } from '../types';

interface HomeScreenProps {
  lessons: Lesson[];
  onSelectLesson: (lesson: Lesson) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ lessons, onSelectLesson }) => {
  return (
    <div className="text-center">
      <h1 className="text-4xl md:text-5xl font-bold text-sky-700 mb-2">Luyện Phát Âm Tiếng Trung</h1>
      <p className="text-lg text-slate-600 mb-8 md:mb-12">Chọn một bài học để bắt đầu</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {lessons.map((lesson) => (
          <button
            key={lesson.id}
            onClick={() => onSelectLesson(lesson)}
            className="group aspect-square bg-white rounded-xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-center items-center p-2 text-center"
          >
            <span className="text-2xl md:text-3xl font-bold text-sky-500 group-hover:text-sky-600 transition-colors">
              Bài {lesson.id}
            </span>
            <span className="text-xs md:text-sm text-slate-700 mt-2">{lesson.vietnameseTitle}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default HomeScreen;
