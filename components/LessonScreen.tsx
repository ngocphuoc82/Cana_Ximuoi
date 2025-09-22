
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Lesson, Word } from '../types';
import { speak } from '../services/ttsService';
import { evaluatePronunciation } from '../services/geminiService';
import HomeIcon from './icons/HomeIcon';
import SpeakerIcon from './icons/SpeakerIcon';
import MicIcon from './icons/MicIcon';
import SkipIcon from './icons/SkipIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';


interface LessonScreenProps {
  lesson: Lesson;
  onGoHome: () => void;
  onStartQuiz: (lesson: Lesson) => void;
  onGoToNextLesson: () => void;
  isLastLesson: boolean;
}

type EvaluationStatus = 'idle' | 'evaluating' | 'success' | 'failure';

const LessonScreen: React.FC<LessonScreenProps> = ({ lesson, onGoHome, onStartQuiz, onGoToNextLesson, isLastLesson }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [evaluation, setEvaluation] = useState<{ score: number; feedback: string } | null>(null);
  const [status, setStatus] = useState<EvaluationStatus>('idle');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const currentWord = lesson.words[currentIndex];

  const cleanup = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
    }
  };
  
  useEffect(() => {
    setCurrentIndex(0);
    resetStateForNextWord();
  }, [lesson.id]);


  useEffect(() => {
    return cleanup;
  }, []);

  const resetStateForNextWord = useCallback(() => {
    setEvaluation(null);
    setStatus('idle');
    setIsRecording(false);
    cleanup();
  }, []);

  const handleNext = useCallback(() => {
    if (currentIndex < lesson.words.length - 1) {
      setCurrentIndex(prev => prev + 1);
      resetStateForNextWord();
    } else {
       setCurrentIndex(prev => prev + 1); // Move to completion screen
    }
  }, [currentIndex, lesson.words.length, resetStateForNextWord]);

  const handleSkip = () => {
    handleNext();
  };

  const handleTryAgain = () => {
    resetStateForNextWord();
  };

  const handlePlaySound = async () => {
    if(isSpeaking) return;
    setIsSpeaking(true);
    try {
        await speak(currentWord.hanzi);
    } catch (error) {
        alert((error as Error).message);
    } finally {
        setIsSpeaking(false);
    }
  };

  const startRecording = async () => {
    if (isRecording) return;
    resetStateForNextWord();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.addEventListener("dataavailable", event => {
        audioChunksRef.current.push(event.data);
      });

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Không thể truy cập micro. Vui lòng cấp quyền và thử lại.");
    }
  };

  const stopRecordingAndEvaluate = () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") return;

    mediaRecorderRef.current.addEventListener("stop", async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setStatus('evaluating');
          const result = await evaluatePronunciation(base64Audio, currentWord);
          setEvaluation(result);
          if (result.score >= 80) {
              setStatus('success');
          } else {
              setStatus('failure');
          }
      };
      mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
    });

    mediaRecorderRef.current.stop();
    setIsRecording(false);
  };
  
  const handleMicClick = () => {
      if (isRecording) {
          stopRecordingAndEvaluate();
      } else {
          startRecording();
      }
  };

  const progressPercentage = Math.min((currentIndex / lesson.words.length) * 100, 100);

  return (
    <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
            <button onClick={onGoHome} className="p-2 rounded-full hover:bg-slate-200 transition-colors">
                <HomeIcon className="w-6 h-6 text-slate-500" />
            </button>
            <div className="text-center">
                <h1 className="text-2xl font-bold text-sky-700">{lesson.title}</h1>
                <p className="text-slate-500">{lesson.vietnameseTitle}</p>
            </div>
            <button onClick={handleSkip} disabled={currentIndex >= lesson.words.length} className="p-2 rounded-full hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <SkipIcon className="w-6 h-6 text-slate-500" />
            </button>
        </div>

        <div className="w-full bg-slate-200 rounded-full h-2.5 mb-8">
            <div className="bg-sky-500 h-2.5 rounded-full" style={{ width: `${progressPercentage}%`, transition: 'width 0.5s' }}></div>
        </div>
        
        {currentIndex < lesson.words.length ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center flex flex-col items-center min-h-[450px]">
                <div className="flex-grow flex flex-col justify-center">
                    <p className="text-7xl md:text-8xl font-bold text-slate-800 mb-4">{currentWord.hanzi}</p>
                    <p className="text-2xl text-slate-500 mb-2">{currentWord.pinyin}</p>
                    <p className="text-lg text-sky-600 font-medium">{currentWord.vietnamese}</p>
                </div>
                
                <div className="w-full mt-8">
                    {status === 'idle' && (
                        <div className="flex justify-center items-center gap-6">
                            <button onClick={handlePlaySound} disabled={isSpeaking} className="p-4 rounded-full bg-slate-100 hover:bg-slate-200 transition disabled:opacity-50">
                                <SpeakerIcon className="w-8 h-8 text-sky-600" isPlaying={isSpeaking} />
                            </button>
                            <button onClick={handleMicClick} className={`p-6 rounded-full transition-colors duration-300 ${isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-sky-500 hover:bg-sky-600'}`}>
                                <MicIcon className="w-10 h-10 text-white" />
                            </button>
                        </div>
                    )}

                    {status === 'evaluating' && (
                        <div className="flex flex-col items-center justify-center">
                            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-sky-500"></div>
                            <p className="mt-4 text-slate-500">Đang đánh giá...</p>
                        </div>
                    )}

                    {(status === 'success' || status === 'failure') && evaluation && (
                        <div className="flex flex-col items-center gap-4">
                            <div className={`flex items-center gap-2 p-2 rounded-lg ${status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {status === 'success' ? <CheckCircleIcon className="w-6 h-6"/> : <XCircleIcon className="w-6 h-6"/>}
                                <span className="text-2xl font-bold">{evaluation.score}%</span>
                            </div>
                            <p className="text-slate-600 px-4">{evaluation.feedback}</p>
                            
                            <div className="mt-4">
                                {status === 'success' ? (
                                    <button onClick={handleNext} className="px-8 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors">
                                        Tiếp theo
                                    </button>
                                ) : (
                                    <button onClick={handleTryAgain} className="px-8 py-3 bg-sky-500 text-white font-bold rounded-lg hover:bg-sky-600 transition-colors">
                                        Làm lại
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        ) : (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center flex flex-col items-center justify-center min-h-[450px]">
                <CheckCircleIcon className="w-24 h-24 text-green-500 mb-4"/>
                <h2 className="text-3xl font-bold text-slate-800 mb-2">Hoàn thành Luyện tập!</h2>
                <p className="text-slate-600 mb-8">Bạn đã luyện tập tất cả các từ trong bài học này.</p>
                <div className="flex flex-col gap-4 w-full max-w-xs">
                    <button 
                        onClick={() => onStartQuiz(lesson)}
                        className="w-full px-8 py-4 bg-sky-500 text-white font-bold rounded-lg hover:bg-sky-600 transition-colors text-lg"
                    >
                        Làm bài kiểm tra
                    </button>
                    <div className="flex flex-col sm:flex-row gap-4 w-full">
                         <button 
                            onClick={onGoHome}
                            className="w-full px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors"
                        >
                            Quay lại trang chủ
                        </button>
                        {!isLastLesson && (
                            <button 
                                onClick={onGoToNextLesson}
                                className="w-full px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors"
                            >
                                Bài học tiếp theo
                            </button>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default LessonScreen;
