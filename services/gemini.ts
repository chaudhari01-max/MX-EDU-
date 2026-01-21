
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserProfile, Language, QuizItem, TextbookMaterial, AnalysisResult } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getChapterMaterial = async (
  imageData: string, 
  lang: Language
): Promise<TextbookMaterial | null> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    You are Mahendra's expert GSEB Guru. Analyze this textbook image.
    1. Chapter Title: Identify it.
    2. 3-Level Summarizer: Provide exactly 10 numbered bullet points for summary, 5 key exam keywords, and a 2-sentence 'RBI Connection' (how this topic relates to banking, economy, or civil services).
    3. Visual Story: Convert the tough concepts from the image into a 150-word Hinglish story that makes it easy to remember.
    4. Auto-Table: Create a comparative or data-driven table based on the chapter facts.
    5. Exercise: Extract 2 major questions and provide high-scoring point-wise answers with an 'Exam Tip'.
    
    Format: Return ONLY valid JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      { inlineData: { data: imageData, mimeType: 'image/jpeg' } },
      { text: prompt }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          chapterTitle: { type: Type.STRING },
          analysis: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.OBJECT,
                properties: {
                  points: { type: Type.ARRAY, items: { type: Type.STRING } },
                  keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rbiConnection: { type: Type.STRING }
                },
                required: ["points", "keywords", "rbiConnection"]
              },
              story: { type: Type.STRING },
              table: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  headers: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rows: { type: Type.ARRAY, items: { type: Type.ARRAY, items: { type: Type.STRING } } }
                },
                required: ["title", "headers", "rows"]
              }
            },
            required: ["summary", "story", "table"]
          },
          qaPairs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
                examTip: { type: Type.STRING }
              },
              required: ["question", "answer", "examTip"]
            }
          }
        },
        required: ["chapterTitle", "analysis", "qaPairs"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "null");
  } catch {
    return null;
  }
};

export const getBookMetadata = async (imageData: string): Promise<{ semesters: string[], chapters: string[] }> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model,
    contents: [
      { inlineData: { data: imageData, mimeType: 'image/jpeg' } },
      { text: "Identify GSEB Textbook. List semesters and 4 chapters. JSON: {semesters: string[], chapters: string[]}" }
    ],
    config: { responseMimeType: "application/json" }
  });
  try { return JSON.parse(response.text || "{}"); } catch { return { semesters: ["Sem 1", "Sem 2"], chapters: [] }; }
};

export const getInterviewFeedback = async (question: string, answer: string, lang: Language): Promise<string> => {
  const ai = getAI();
  const model = 'gemini-3-pro-preview';
  const response = await ai.models.generateContent({
    model,
    contents: `RBI Interviewer Feedback in ${lang}: Q: ${question}, A: ${answer}`,
  });
  return response.text || "Feedback pending...";
};

export const generateQuizFromImage = async (base64Image: string, lang: Language): Promise<QuizItem[]> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model,
    contents: [
      { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
      { text: `3 MCQs in ${lang}. JSON array.` }
    ],
    config: { responseMimeType: "application/json" }
  });
  try { return JSON.parse(response.text || "[]"); } catch { return []; }
};

export const getPodcastAudio = async (topic: string, profile: UserProfile): Promise<string | null> => {
  const ai = getAI();
  const model = 'gemini-2.5-flash-preview-tts';
  const prompt = `Explain '${topic}' for ${profile.name} (14yr). Mention RBI. Hinglish.`;
  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
};

export const getKnowledgeLink = async (schoolTopic: string): Promise<string> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model,
    contents: `Link 8th grade '${schoolTopic}' to RBI Grade B.`,
  });
  return response.text || "Link active.";
};

export const chatWithBuddy = async (message: string, lang: Language, profile: UserProfile): Promise<string> => {
  const ai = getAI();
  const model = 'gemini-3-pro-preview';
  const response = await ai.models.generateContent({
    model,
    contents: message,
    config: { systemInstruction: `GSEB 8th & RBI Aspirant Buddy. Hinglish.` }
  });
  return response.text || "Thinking...";
};
