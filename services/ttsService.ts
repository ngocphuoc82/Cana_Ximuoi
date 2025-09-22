
export const speak = (text: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis) {
      reject(new Error('Trình duyệt của bạn không hỗ trợ Text-to-Speech.'));
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.8; 

    utterance.onend = () => {
      resolve();
    };

    utterance.onerror = (event) => {
      reject(new Error(`Lỗi phát âm: ${event.error}`));
    };
    
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
};
