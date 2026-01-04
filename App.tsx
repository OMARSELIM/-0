
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import FileCard from './components/FileCard';
import { FileData, AnalysisResult } from './types';
import { analyzeFile } from './services/geminiService';

const App: React.FC = () => {
  const [file, setFile] = useState<FileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setError(null);
    setResult(null);

    const reader = new FileReader();
    
    // For images, we need base64. For text/docs, we read as text or just info.
    if (selectedFile.type.startsWith('image/')) {
      reader.readAsDataURL(selectedFile);
    } else {
      reader.readAsText(selectedFile);
    }

    reader.onload = async () => {
      const fileData: FileData = {
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
        lastModified: selectedFile.lastModified,
      };

      if (selectedFile.type.startsWith('image/')) {
        fileData.base64 = (reader.result as string).split(',')[1];
      } else {
        fileData.content = reader.result as string;
      }

      setFile(fileData);
    };
  }, []);

  const triggerAnalysis = async () => {
    if (!file) return;
    
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeFile(file);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError("حدث خطأ أثناء تحليل الملف. تأكد من اتصال الإنترنت وصلاحية الملف.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'آمن': return 'bg-green-100 text-green-700 border-green-200';
      case 'تحذير': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'خطر': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8 text-center bg-gradient-to-br from-indigo-50 to-white">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">تحليل الملفات الذكي</h2>
            <p className="text-gray-600 mb-8">ارفع ملفك (نصي، صورة، برمجي) وسيقوم الذكاء الاصطناعي بفحصه فوراً</p>

            <div className="relative group max-w-lg mx-auto">
              <input
                type="file"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="border-2 border-dashed border-gray-300 group-hover:border-indigo-500 rounded-2xl p-10 transition-all bg-white shadow-sm flex flex-col items-center">
                <div className="bg-indigo-100 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="font-medium text-gray-700">اضغط هنا أو اسحب الملف لرفعه</p>
                <p className="text-sm text-gray-400 mt-1">يدعم الصور، الملفات النصية، الأكواد البرمجية (JSON, JS, PY, TXT, الخ)</p>
              </div>
            </div>
          </div>

          <div className="p-8 border-t border-gray-100">
            {file && !result && !loading && (
              <div className="space-y-6">
                <FileCard file={file} onRemove={() => setFile(null)} />
                <button 
                  onClick={triggerAnalysis}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  بدء الفحص والتحليل
                </button>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="text-indigo-600 font-medium animate-pulse text-lg">جاري فحص محتويات الملف بعناية...</p>
                <p className="text-gray-400 text-sm">يقوم Gemini بتحليل الكلمات والأنماط للكشف عن المخاطر والفرص</p>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            {result && (
              <div className="space-y-8 animate-in fade-in duration-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-gray-800">تقرير الفحص</h3>
                  <div className={`px-4 py-1.5 rounded-full border text-sm font-bold ${getStatusColor(result.securityRating)}`}>
                    حالة الملف: {result.securityRating}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      الملخص
                    </h4>
                    <p className="text-gray-600 leading-relaxed">{result.summary}</p>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                      </svg>
                      النقاط الرئيسية
                    </h4>
                    <ul className="space-y-2">
                      {result.keyPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-600">
                          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-2 flex-shrink-0" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                  <h4 className="font-bold text-gray-800 mb-4 text-xl">تحليل تفصيلي</h4>
                  <div className="prose prose-indigo max-w-none text-gray-700 whitespace-pre-wrap leading-loose">
                    {result.detailedAnalysis}
                  </div>
                </div>

                <button 
                  onClick={() => {setFile(null); setResult(null);}}
                  className="text-indigo-600 font-bold hover:text-indigo-800 flex items-center gap-2 mx-auto"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  تحليل ملف آخر
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
            <div className="bg-blue-50 p-3 rounded-full mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h5 className="font-bold text-gray-800">حماية الخصوصية</h5>
            <p className="text-sm text-gray-500 mt-2">يتم تحليل الملفات سحابياً بشكل مؤقت ولا يتم تخزين بياناتك الحساسة</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
            <div className="bg-emerald-50 p-3 rounded-full mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h5 className="font-bold text-gray-800">سرعة فائقة</h5>
            <p className="text-sm text-gray-500 mt-2">يعتمد على موديل Gemini 3 Flash للوصول لنتائج فورية وذكية</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
            <div className="bg-purple-50 p-3 rounded-full mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h5 className="font-bold text-gray-800">دقة التحليل</h5>
            <p className="text-sm text-gray-500 mt-2">يكتشف الأخطاء البرمجية، المخاطر الأمنية، ويلخص المحتوى بدقة</p>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-400 text-sm border-t border-gray-200 bg-white mt-12">
        &copy; {new Date().getFullYear()} جميع الحقوق محفوظة - تم التطوير باستخدام Google Gemini API
      </footer>
    </div>
  );
};

export default App;
