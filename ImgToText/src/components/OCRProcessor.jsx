import React, { useState, useRef, useCallback } from 'react';
import Tesseract from 'tesseract.js';

const LANGUAGES = [
  { code: 'eng', label: 'English' },
  { code: 'spa', label: 'Spanish' },
  { code: 'fra', label: 'French' },
  { code: 'deu', label: 'German' },
  { code: 'ita', label: 'Italian' },
  { code: 'por', label: 'Portuguese' },
  { code: 'chi_sim', label: 'Chinese (Simplified)' },
  { code: 'jpn', label: 'Japanese' },
  { code: 'kor', label: 'Korean' },
  { code: 'ara', label: 'Arabic' },
  { code: 'hin', label: 'Hindi' },
  { code: 'rus', label: 'Russian' },
];

export default function OCRProcessor({ image, onResult }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [language, setLanguage] = useState('eng');
  const [error, setError] = useState('');
  const workerRef = useRef(null);
  const isRunningRef = useRef(false);

  const handleExtract = useCallback(async () => {
    if (!image) {
      setError('Please upload an image first.');
      return;
    }
    if (isRunningRef.current) return;

    isRunningRef.current = true;
    setIsProcessing(true);
    setError('');
    setProgress(0);
    setStatus('Initializing OCR engine...');
    onResult('');

    try {
      const { createWorker } = Tesseract;
      const worker = await createWorker(language, 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            const pct = Math.round(m.progress * 100);
            setProgress(pct);
            setStatus(`Recognizing text... ${pct}%`);
          } else if (m.status === 'loading tesseract core') {
            setStatus('Loading OCR core...');
            setProgress(5);
          } else if (m.status === 'initializing tesseract') {
            setStatus('Initializing engine...');
            setProgress(10);
          } else if (m.status === 'loading language traineddata') {
            setStatus(`Loading language data (${language})...`);
            setProgress(20);
          } else if (m.status === 'initializing api') {
            setStatus('Preparing API...');
            setProgress(30);
          }
        },
      });

      workerRef.current = worker;

      setStatus('Processing image...');
      const { data } = await worker.recognize(image.file);

      await worker.terminate();
      workerRef.current = null;

      setProgress(100);
      setStatus('Done!');

      if (!data.text || data.text.trim() === '') {
        setError('No text detected in the image. Try a clearer image or a different language.');
        onResult('');
      } else {
        onResult(data.text);
      }
    } catch (err) {
      console.error('OCR error:', err);
      setError('OCR processing failed. Please try again with a different image.');
      onResult('');
    } finally {
      setIsProcessing(false);
      isRunningRef.current = false;
    }
  }, [image, language, onResult]);

  const handleCancel = async () => {
    if (workerRef.current) {
      try {
        await workerRef.current.terminate();
      } catch (_) {}
      workerRef.current = null;
    }
    isRunningRef.current = false;
    setIsProcessing(false);
    setStatus('Cancelled');
    setProgress(0);
  };

  return (
    <div className="w-full space-y-4 animate-fade-in">
      {/* Language Selector */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">
          Language:
        </label>
        <div className="relative flex-1 max-w-xs">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isProcessing}
            className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors disabled:opacity-60"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
          <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Extract Button */}
      <div className="flex gap-3">
        <button
          onClick={handleExtract}
          disabled={!image || isProcessing}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg shadow-indigo-200 dark:shadow-indigo-900 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isProcessing ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Processing...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Extract Text
            </>
          )}
        </button>

        {isProcessing && (
          <button
            onClick={handleCancel}
            className="px-4 py-3 rounded-xl border border-red-300 dark:border-red-700 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium text-sm transition-all duration-200 hover:scale-105 active:scale-95"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Progress Bar */}
      {isProcessing && (
        <div className="space-y-2 animate-fade-in">
          <div className="flex justify-between items-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">{status}</p>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{progress}%</p>
          </div>
          <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full progress-shimmer transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Step indicators */}
          <div className="flex justify-between mt-1">
            {['Load', 'Initialize', 'Recognize', 'Done'].map((step, i) => {
              const threshold = [0, 30, 50, 100][i];
              const active = progress >= threshold;
              return (
                <div key={step} className="flex flex-col items-center gap-1">
                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${active ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
                  <span className={`text-[10px] ${active ? 'text-indigo-500 font-medium' : 'text-gray-400 dark:text-gray-600'}`}>{step}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 animate-fade-in">
          <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}
