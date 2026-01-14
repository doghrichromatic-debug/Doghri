import React, { useState } from 'react';
import { ImageUpload } from './components/ImageUpload';
import { Button } from './components/Button';
import { CompareSlider } from './components/CompareSlider';
import { convertToBlackAndWhite } from './services/gemini';
import { ProcessingStatus } from './types';

function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (base64: string, type: string) => {
    setOriginalImage(base64);
    setMimeType(type);
    setProcessedImage(null);
    setStatus(ProcessingStatus.IDLE);
    setError(null);
  };

  const handleProcess = async () => {
    if (!originalImage || !mimeType) return;

    setStatus(ProcessingStatus.PROCESSING);
    setError(null);

    try {
      const result = await convertToBlackAndWhite(originalImage, mimeType);
      setProcessedImage(result);
      setStatus(ProcessingStatus.SUCCESS);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setStatus(ProcessingStatus.ERROR);
    }
  };

  const handleDownload = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `inkflow-bw-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setOriginalImage(null);
    setProcessedImage(null);
    setStatus(ProcessingStatus.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-neutral-900 bg-neutral-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.4 4.4a2 2 0 0 0-2.8 0L3.4 17.6a2 2 0 0 0 0 2.8l.2.2a2 2 0 0 0 2.8 0L19.4 7.4a2 2 0 0 0 0-2.8zM4.8 19l-.2-.2 1.4-1.4.2.2L4.8 19zm14.4-11.8L7.6 18.8l-.2-.2L19 7.4l.2-.2z" opacity="0.5"/>
              <path d="M20.71 7.04c.39-.39.39-1.04 0-1.41l-2.34-2.34c-.37-.39-1.02-.39-1.41 0l-1.84 1.83 3.75 3.75M3 17.25V21h3.75L17.81 9.93l-3.75-3.75L3 17.25z"/>
            </svg>
            <span className="text-xl font-bold tracking-tight text-white">InkFlow</span>
          </div>
          <div className="text-xs text-neutral-500 font-mono">
            Powered by Gemini
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-8 flex flex-col items-center">
        
        {/* Intro Text - Only show if no image selected */}
        {!originalImage && (
          <div className="text-center max-w-2xl mx-auto mt-12 mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
              Turn sketches into <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-200 to-neutral-500">clean ink.</span>
            </h1>
            <p className="text-lg text-neutral-400 mb-8">
              Upload your photos, calligraphy, or doodles. Our AI will strip away the noise and paper texture, leaving you with perfect, high-contrast black and white line art.
            </p>
          </div>
        )}

        {/* Action Area */}
        <div className="w-full max-w-3xl">
          {error && (
            <div className="mb-6 bg-red-900/20 border border-red-800 text-red-200 p-4 rounded-lg flex items-center">
              <svg className="w-5 h-5 mr-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {!originalImage ? (
            <ImageUpload onImageSelected={handleImageSelect} />
          ) : (
            <div className="flex flex-col space-y-6 animate-in fade-in zoom-in duration-300">
              
              {/* Toolbar */}
              <div className="flex flex-wrap gap-4 items-center justify-between bg-neutral-900 p-4 rounded-xl border border-neutral-800">
                <div className="flex gap-2">
                  <Button 
                    onClick={handleReset} 
                    variant="ghost" 
                    title="Upload new image"
                  >
                    Back
                  </Button>
                </div>
                
                <div className="flex gap-3">
                  {!processedImage && (
                     <Button 
                     onClick={handleProcess} 
                     isLoading={status === ProcessingStatus.PROCESSING}
                     disabled={status === ProcessingStatus.PROCESSING}
                     variant="primary"
                     icon={
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                       </svg>
                     }
                   >
                     Make B&W
                   </Button>
                  )}
                 
                  {processedImage && (
                    <Button 
                      onClick={handleDownload} 
                      variant="primary"
                      icon={
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      }
                    >
                      Download
                    </Button>
                  )}
                </div>
              </div>

              {/* Viewer */}
              <div className="relative rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800 shadow-2xl min-h-[400px] flex items-center justify-center">
                {status === ProcessingStatus.PROCESSING ? (
                  <div className="absolute inset-0 z-20 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center">
                    <div className="w-16 h-16 border-4 border-neutral-600 border-t-white rounded-full animate-spin mb-4"></div>
                    <p className="text-white font-medium animate-pulse">Processing image...</p>
                    <p className="text-neutral-400 text-sm mt-2">Extracting lines & removing texture</p>
                  </div>
                ) : null}

                {processedImage ? (
                  <CompareSlider beforeImage={originalImage} afterImage={processedImage} />
                ) : (
                  <img 
                    src={originalImage} 
                    alt="Original" 
                    className="max-h-[70vh] w-auto object-contain mx-auto"
                  />
                )}
              </div>

              {/* Help Text */}
              {processedImage && (
                <p className="text-center text-neutral-500 text-sm">
                  Drag the slider to compare original vs processed.
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-900 py-6 mt-12 bg-neutral-950">
        <div className="max-w-5xl mx-auto px-4 text-center text-neutral-600 text-sm">
          <p>&copy; {new Date().getFullYear()} InkFlow. Built with React & Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;