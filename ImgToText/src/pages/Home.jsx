import React, { useState, useCallback } from 'react';
import ImageUpload from '../components/ImageUpload';
import OCRProcessor from '../components/OCRProcessor';
import TextResult from '../components/TextResult';

export default function Home() {
  const [image, setImage] = useState(null);
  const [extractedText, setExtractedText] = useState('');

  const handleImageChange = useCallback((file) => {
    // Revoke previous object URL to free memory
    if (image?.preview) URL.revokeObjectURL(image.preview);
    setExtractedText('');
    setImage({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    });
  }, [image]);

  const handleReset = useCallback(() => {
    if (image?.preview) URL.revokeObjectURL(image.preview);
    setImage(null);
    setExtractedText('');
  }, [image]);

  const handleResult = useCallback((text) => {
    setExtractedText(text);
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 px-4 py-10">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Hero text */}
        <div className="text-center space-y-2 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Extract Text from{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Any Image
            </span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-base max-w-md mx-auto">
            Upload a photo, screenshot, or document and get the text instantly — 100% free, runs in your browser.
          </p>
        </div>

        {/* Features pill bar */}
        <div className="flex flex-wrap justify-center gap-2 animate-fade-in">
          {['No signup required', 'Runs locally', '12+ languages', 'Privacy-first'].map((f) => (
            <span key={f} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-600 dark:text-gray-300 shadow-sm">
              <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              {f}
            </span>
          ))}
        </div>

        {/* Main card */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl shadow-gray-200/60 dark:shadow-gray-950/60 border border-gray-100 dark:border-gray-800 p-6 sm:p-8 space-y-6">

          {/* Step 1: Upload */}
          <section>
            <StepLabel number={1} label="Upload your image" />
            <ImageUpload
              image={image}
              onImageChange={handleImageChange}
              onReset={handleReset}
              disabled={false}
            />
          </section>

          {/* Divider */}
          {image && (
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
              <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                <svg className="w-3.5 h-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
              <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
            </div>
          )}

          {/* Step 2: Extract */}
          {image && (
            <section className="animate-slide-up">
              <StepLabel number={2} label="Extract text" />
              <OCRProcessor image={image} onResult={handleResult} />
            </section>
          )}

          {/* Step 3: Result */}
          {extractedText && (
            <>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
                <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
              </div>
              <section className="animate-slide-up">
                <StepLabel number={3} label="Your extracted text" />
                <TextResult text={extractedText} onReset={handleReset} />
              </section>
            </>
          )}
        </div>

        {/* How it works */}
        <div className="grid grid-cols-3 gap-4 animate-fade-in">
          {[
            { icon: '📤', title: 'Upload', desc: 'Drag & drop or browse for an image' },
            { icon: '⚡', title: 'Process', desc: 'OCR engine analyzes the image locally' },
            { icon: '📋', title: 'Copy', desc: 'Copy or download your extracted text' },
          ].map((step) => (
            <div key={step.title} className="text-center p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="text-2xl mb-2">{step.icon}</div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{step.title}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-400 dark:text-gray-600 pb-4">
          Powered by{' '}
          <span className="font-semibold text-indigo-400">Tesseract.js</span>
          {' '}— all processing happens in your browser. No data is sent to any server.
        </p>
      </div>
    </main>
  );
}

function StepLabel({ number, label }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
        {number}
      </div>
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</h3>
    </div>
  );
}
