import React, { useState, useRef } from 'react';
import { Upload, Download, Image as ImageIcon, Zap, CheckCircle, AlertCircle } from 'lucide-react';
import Toast from './components/Toast';
import ImageProcessor from './utils/ImageProcessor';

interface ProcessedImage {
  original: string;
  enhanced: string;
  originalFile: File;
}

function App() {
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processedImage, setProcessedImage] = useState<ProcessedImage | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const validateFile = (file: File): boolean => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!validTypes.includes(file.type)) {
      showToast('Please upload only JPG, JPEG, or PNG files', 'error');
      return false;
    }

    if (file.size > maxSize) {
      showToast('File size must be less than 10MB', 'error');
      return false;
    }

    return true;
  };

  const processImage = async (file: File) => {
    if (!validateFile(file)) return;

    setProcessing(true);
    setProgress(0);
    
    try {
      showToast('Starting image enhancement...', 'info');
      
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 15;
        });
      }, 200);

      const originalUrl = URL.createObjectURL(file);
      const enhancedUrl = await ImageProcessor.enhanceImage(file, (progress) => {
        setProgress(Math.min(progress, 95));
      });

      clearInterval(progressInterval);
      setProgress(100);

      setProcessedImage({
        original: originalUrl,
        enhanced: enhancedUrl,
        originalFile: file
      });

      showToast('Image enhanced successfully!', 'success');
    } catch (error) {
      showToast('Failed to enhance image. Please try again.', 'error');
      console.error('Processing error:', error);
    } finally {
      setProcessing(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImage(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImage(e.target.files[0]);
    }
  };

  const downloadEnhancedImage = () => {
    if (!processedImage) return;

    const link = document.createElement('a');
    link.href = processedImage.enhanced;
    link.download = `enhanced_${processedImage.originalFile.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Download started!', 'success');
  };

  const resetApp = () => {
    setProcessedImage(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              Ez - HD Photo
            </h1>
          </div>
          <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto">
            Transform your images into stunning HD quality using advanced AI upscaling technology.

Developed by EZGT
          </p>
        </header>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {!processedImage ? (
            /* Upload Section */
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-12 border border-white/20">
              <div
                className={`border-2 border-dashed rounded-2xl p-12 md:p-16 text-center transition-all duration-300 ${
                  dragActive 
                    ? 'border-purple-400 bg-purple-500/20' 
                    : 'border-white/30 hover:border-white/50 hover:bg-white/5'
                } ${processing ? 'pointer-events-none opacity-50' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {!processing ? (
                  <>
                    <div className="mb-6">
                      <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                        <Upload className="h-10 w-10 text-white" />
                      </div>
                      <h3 className="text-2xl font-semibold text-white mb-2">
                        Upload Your Photo
                      </h3>
                      <p className="text-blue-100 text-lg">
                        Drag and drop your image here, or click to browse
                      </p>
                    </div>

                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
                    >
                      Choose File
                    </button>

                    <p className="text-sm text-blue-200 mt-4">
                      Supports JPG, JPEG, PNG • Max file size: 10MB
                    </p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept="image/jpeg,image/jpg,image/png"
                      onChange={handleFileSelect}
                    />
                  </>
                ) : (
                  /* Processing State */
                  <div className="py-8">
                    <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
                      <ImageIcon className="h-10 w-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-semibold text-white mb-4">
                      Enhancing Your Image
                    </h3>
                    <p className="text-blue-100 mb-6">
                      Please wait while we apply super-resolution enhancement...
                    </p>
                    
                    {/* Progress Bar */}
                    <div className="max-w-md mx-auto">
                      <div className="flex justify-between text-sm text-blue-200 mb-2">
                        <span>Progress</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-300 ease-out"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Results Section */
            <div className="space-y-8">
              {/* Comparison View */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20">
                <h2 className="text-2xl font-bold text-white mb-6 text-center">
                  Enhancement Results
                </h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Original Image */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-blue-100 text-center">
                      Original Image
                    </h3>
                    <div className="relative group">
                      <img
                        src={processedImage.original}
                        alt="Original"
                        className="w-full rounded-xl shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 rounded-xl transition-colors duration-300"></div>
                    </div>
                  </div>

                  {/* Enhanced Image */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-green-100 text-center flex items-center justify-center gap-2">
                      <CheckCircle className="h-5 w-5" />
                      Enhanced HD Image
                    </h3>
                    <div className="relative group">
                      <img
                        src={processedImage.enhanced}
                        alt="Enhanced"
                        className="w-full rounded-xl shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 rounded-xl transition-colors duration-300"></div>
                      <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                        Ez-HD
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20">
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <button
                    onClick={downloadEnhancedImage}
                    className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center gap-3"
                  >
                    <Download className="h-5 w-5" />
                    Download HD Result
                  </button>
                  
                  <button
                    onClick={resetApp}
                    className="px-8 py-4 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 backdrop-blur-sm border border-white/30"
                  >
                    Enhance Another Image
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
            <div className="w-12 h-12 mx-auto mb-4 bg-purple-500 rounded-xl flex items-center justify-center">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">AI Powered</h3>
            <p className="text-blue-100 text-sm">Advanced algorithms for superior image enhancement</p>
          </div>
          
          <div className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
            <div className="w-12 h-12 mx-auto mb-4 bg-blue-500 rounded-xl flex items-center justify-center">
              <ImageIcon className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">HD Quality</h3>
            <p className="text-blue-100 text-sm">Transform low-res images to stunning HD quality</p>
          </div>
          
          <div className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
            <div className="w-12 h-12 mx-auto mb-4 bg-green-500 rounded-xl flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Fast Processing</h3>
            <p className="text-blue-100 text-sm">Quick enhancement without compromising quality</p>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;