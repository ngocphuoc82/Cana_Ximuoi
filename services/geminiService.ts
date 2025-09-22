
import { GoogleGenAI, Type } from "@google/genai";
import { Word, QuizQuestion } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
    return {
        inlineData: {
            data: base64Data,
            mimeType,
        },
    };
};

export const evaluatePronunciation = async (
    audioBase64: string,
    targetWord: Word
): Promise<{ score: number; feedback: string }> => {
    try {
        const audioPart = fileToGenerativePart(audioBase64, "audio/webm");
        
        const prompt = `Bạn là một giáo viên dạy phát âm tiếng Trung phổ thông chuyên nghiệp cho người Việt.
Học sinh đang cố gắng phát âm từ: "${targetWord.hanzi}" (pinyin: ${targetWord.pinyin}).
Hãy nghe bản ghi âm của học sinh.

Phân tích cách phát âm dựa trên:
1.  **Thanh mẫu và Vận mẫu:** Phụ âm và nguyên âm có được phát âm chính xác không?
2.  **Thanh điệu:** Thanh điệu của mỗi chữ có đúng không (ví dụ: thanh 1, thanh 2, v.v.)?
3.  **Độ rõ và trôi chảy:** Giọng nói có rõ ràng và tự nhiên không?

Dựa trên phân tích của bạn, hãy cho điểm từ 0 đến 100, trong đó 100 là phát âm hoàn hảo như người bản xứ.
Đồng thời, hãy đưa ra một phản hồi ngắn gọn, mang tính xây dựng bằng tiếng Việt, nêu bật những gì họ đã làm tốt và một lĩnh vực chính cần cải thiện.

Phản hồi của bạn BẮT BUỘC phải là một đối tượng JSON hợp lệ duy nhất, không có văn bản nào khác trước hoặc sau nó.
Đối tượng JSON phải có hai khóa sau:
- "score": Một số từ 0 đến 100.
- "feedback": Một chuỗi chứa phản hồi của bạn bằng tiếng Việt.`;


        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                { parts: [ {text: prompt}, audioPart ] }
            ],
            config: {
                responseMimeType: 'application/json'
            }
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);
        return {
            score: Number(result.score),
            feedback: result.feedback,
        };

    } catch (error) {
        console.error("Lỗi khi đánh giá phát âm:", error);
        return {
            score: 0,
            feedback: "Đã xảy ra lỗi khi kết nối với AI để đánh giá. Vui lòng thử lại.",
        };
    }
};

export const generateQuiz = async (words: Word[]): Promise<QuizQuestion[]> => {
    try {
        const wordList = words.map(w => `${w.hanzi} (${w.pinyin}): ${w.vietnamese}`).join(', ');
        const prompt = `Dựa trên danh sách từ vựng sau đây từ một bài học tiếng Trung: ${wordList}. 
Hãy tạo một bài kiểm tra trắc nghiệm ngắn gồm 5 câu hỏi để kiểm tra hiểu biết của người dùng. 
Người dùng là người Việt Nam. Tạo bài kiểm tra bằng tiếng Việt.
Mỗi câu hỏi nên tập trung vào việc nhận dạng chữ Hán, pinyin hoặc nghĩa tiếng Việt.
Phản hồi CHỈ với một đối tượng JSON là một mảng các câu hỏi.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            question: {
                                type: Type.STRING,
                                description: 'Câu hỏi bằng tiếng Việt.'
                            },
                            options: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING },
                                description: 'Bốn lựa chọn trả lời.'
                            },
                            answer: {
                                type: Type.STRING,
                                description: 'Đáp án đúng chính xác.'
                            }
                        }
                    }
                }
            }
        });
        
        const jsonString = response.text.trim();
        const quizData = JSON.parse(jsonString);
        return quizData;

    } catch (error) {
        console.error("Lỗi khi tạo bài kiểm tra:", error);
        throw new Error("Không thể tạo bài kiểm tra. Vui lòng thử lại.");
    }
};
