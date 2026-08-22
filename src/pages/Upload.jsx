import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { useRecommendations } from '../hooks/useRecommendations';
import { Upload as UploadIcon, Camera, Loader, Check } from 'lucide-react';

export default function Upload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  
  const { loading, error, uploadImage } = useRecommendations();
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = async (file) => {
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Show preview
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e) => {
    handleFileSelect(e.target.files?.[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-stack-lg">
        {/* Header */}
        <div className="space-y-stack-md text-center">
          <h1 className="text-display-lg-mobile md:text-display-lg text-primary font-bold">
            AI Scanning Chamber
          </h1>
          <p className="text-body-lg text-on-surface-variant">
            Upload a sneaker image to discover similar styles from our collection.
          </p>
        </div>

        {/* Upload Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
          {/* Upload Box */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-outline-variant rounded-lg p-stack-md bg-surface-lowest hover:border-primary transition-smooth cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center space-y-4 py-12">
              <UploadIcon className="w-12 h-12 text-on-surface-variant group-hover:text-primary transition-smooth" />
              <div className="text-center">
                <p className="text-body-md text-on-surface font-semibold">
                  Drag and drop your image here
                </p>
                <p className="text-body-md text-on-surface-variant mt-1">
                  or click to browse
                </p>
              </div>
              <p className="text-label-sm text-on-surface-variant uppercase">
                JPG, PNG up to 10MB
              </p>
            </div>
          </div>

          {/* Camera Input */}
          <div className="flex flex-col gap-stack-md">
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="border-2 border-dashed border-outline-variant rounded-lg p-stack-md bg-surface-lowest hover:border-primary transition-smooth cursor-pointer group flex flex-col items-center justify-center space-y-4 py-12"
            >
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <Camera className="w-12 h-12 text-on-surface-variant group-hover:text-primary transition-smooth" />
              <div className="text-center">
                <p className="text-body-md text-on-surface font-semibold">
                  Take a photo
                </p>
                <p className="text-body-md text-on-surface-variant mt-1">
                  Use your camera
                </p>
              </div>
            </button>
          </div>
        </div>

          {/* Preview */}
        {preview && (
          <div className="space-y-stack-md">
            <h2 className="text-headline-md text-primary font-semibold">
              Preview
            </h2>
            <div className="relative aspect-square rounded-lg overflow-hidden border border-outline-variant bg-surface-lowest">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-contain"
              />

              {/* Loading Overlay */}
              {loading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-center space-y-4">
                    {uploadProgress < 100 ? (
                      <>
                        <Loader className="w-8 h-8 text-primary animate-spin mx-auto" />
                        <p className="text-primary text-body-md">
                          Analyzing sneaker...
                        </p>
                        <div className="w-48 h-1 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <Check className="w-8 h-8 text-primary mx-auto" />
                        <p className="text-primary text-body-md">
                          Analysis complete!
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cheap Alternatives Options */}
            {!loading && (
              <div className="bg-surface-container border border-outline-variant rounded-lg p-stack-md space-y-stack-sm mt-4">
                <label className="text-body-md text-on-surface font-semibold flex flex-col gap-2">
                  Looking for cheap alternatives? (Optional)
                  <input
                    type="number"
                    placeholder="Enter maximum budget in INR (e.g. 5000)"
                    className="w-full bg-surface-lowest border border-outline-variant rounded p-3 mt-1 text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary transition-colors"
                    id="max-price-input"
                  />
                </label>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-surface-container border border-error rounded-lg p-4 space-y-2 mt-4">
                <p className="text-label-sm text-error uppercase">Error</p>
                <p className="text-error text-body-md">{error}</p>
                <p className="text-on-surface-variant text-label-sm">
                  Make sure your image contains a sneaker and is clear and well-lit.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-stack-sm pt-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setPreview(null);
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                  const maxPriceInput = document.getElementById('max-price-input');
                  if (maxPriceInput) maxPriceInput.value = '';
                }}
                className="flex-1"
                disabled={loading}
              >
                Clear
              </Button>
              {!loading && (
                <Button
                  onClick={async () => {
                    const maxPriceInput = document.getElementById('max-price-input');
                    const maxPrice = maxPriceInput?.value ? parseInt(maxPriceInput.value, 10) : null;
                    
                    try {
                      setUploadProgress(0);
                      
                      if (!selectedFile) return;

                      await uploadImage(selectedFile, maxPrice);
                      setUploadProgress(100);
                      
                      setTimeout(() => {
                        navigate('/results');
                      }, 500);
                    } catch (err) {
                      setUploadProgress(0);
                    }
                  }}
                  className="flex-1"
                >
                  Analyze Sneaker
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-surface-container border border-outline-variant rounded-lg p-stack-md space-y-stack-sm">
          <h3 className="text-headline-md text-primary font-semibold">
            Tips for best results
          </h3>
          <ul className="space-y-2 text-body-md text-on-surface">
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>Use clear, well-lit photos of sneakers</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>Show the side or front view of the shoe</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>Avoid blurry or partially hidden sneakers</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span>
              <span>High contrast images work best</span>
            </li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
