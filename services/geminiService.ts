
import { GoogleGenAI, Type } from "@google/genai";
import { FileData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFile = async (file: FileData) => {
  const model = "gemini-3-flash-preview";
  
  let contents: any[] = [];
  
  const systemInstruction = `
    أنت خبير في تحليل الملفات والأمن السيبراني. 
    قم بتحليل الملف المقدم وتقديم تقرير مفصل باللغة العربية.
    يجب أن يتضمن التقرير:
    1. ملخص سريع لمحتوى الملف.
    2. النقاط الرئيسية المستخلصة.
    3. تقييم أمني (آمن، تحذير، خطر) بناءً على المحتوى (مثلاً: وجود أكواد مريبة، لغة هجومية، أو معلومات حساسة).
    4. تحليل مفصل.
    
    يجب أن تكون الاستجابة بصيغة JSON حصراً.
  `;

  if (file.type.startsWith('image/')) {
    contents = [
      {
        inlineData: {
          mimeType: file.type,
          data: file.base64!,
        },
      },
      { text: "حلل هذه الصورة بالتفصيل وقدم التقرير بالصيغة المطلوبة." }
    ];
  } else {
    contents = [
      { text: `اسم الملف: ${file.name}\nنوع الملف: ${file.type}\nالمحتوى:\n${file.content?.substring(0, 30000)}` }
    ];
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contents },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          keyPoints: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          securityRating: { 
            type: Type.STRING,
            description: "يجب أن يكون 'آمن' أو 'تحذير' أو 'خطر'"
          },
          detailedAnalysis: { type: Type.STRING }
        },
        required: ["summary", "keyPoints", "securityRating", "detailedAnalysis"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};
