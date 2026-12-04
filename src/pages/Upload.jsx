import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import Button from '../components/Button';
import ScannerOverlay from '../components/ScannerOverlay';
import { useRecommendations } from '../hooks/useRecommendations';
import { validateUploadFile, validateMaxPrice } from '../utils/uploadValidation';
import {
  Upload as UploadIcon,
  Camera,
  Sparkles,
  DollarSign,
  AlertCircle,
  History,
  Trash2,
} from 'lucide-react';

export default function Upload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const {
    loading,
    error,
    uploadImage,
    clearError,
    scanHistory,
    loadHistoryItem,
    clearHistory,
  } = useRecommendations();

  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [scanPhase, setScanPhase] = useState('uploading');
  const [searchMode, setSearchMode] = useState('alternatives'); // 'alternatives' | 'similar'
  const [maxPrice, setMaxPrice] = useState('');
  const [validationError, setValidationError] = useState(null);

  const handleFileSelect = (file) => {
    if (!file) return;
    clearError();

    const check = validateUploadFile(file);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    setValidationError(null);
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

  const handleInitiateScan = async () => {
    const fileCheck = validateUploadFile(selectedFile);
    if (!fileCheck.valid) {
      setValidationError(fileCheck.error);
      return;
    }

    const budgetCheck =
      searchMode === 'alternatives'
        ? validateMaxPrice(maxPrice)
        : { valid: true, value: null, error: null };

    if (!budgetCheck.valid) {
      setValidationError(budgetCheck.error);
      return;
    }

    setValidationError(null);
    setScanPhase('uploading');
    setUploadProgress(0);

    try {
      await uploadImage(selectedFile, {
        mode: searchMode,
        maxPrice: budgetCheck.value,
        onUploadProgress: (pct) => {
          setUploadProgress(pct);
          if (pct >= 100) {
            setScanPhase('analyzing');
          }
        },
      });
      navigate('/results');
    } catch {
      setUploadProgress(0);
      setScanPhase('uploading');
    }
  };

  const handleClear = () => {
    setPreview(null);
    setSelectedFile(null);
    setMaxPrice('');
    setUploadProgress(0);
    setScanPhase('uploading');
    setValidationError(null);
    clearError();
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const activeError = validationError || error;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Clean Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl text-white font-extrabold tracking-tight uppercase">
            Visual Sneaker Search
          </h1>
          <p className="text-neutral-400 text-sm max-w-md mx-auto">
            Upload or take a photo of any sneaker. We’ll find matching pairs and show you budget-friendly alternatives.
          </p>
        </div>

        {/* Upload Container */}
        {!preview ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Drag and Drop Zone */}
              <button
                type="button"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload sneaker photo from device"
                className="bg-surface-low border border-white/10 hover:border-white/30 rounded-xl p-8 cursor-pointer transition-all duration-200 group flex flex-col items-center justify-center text-center space-y-3 min-h-[240px] w-full"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileInputChange}
                  className="hidden"
                  aria-hidden="true"
                  tabIndex={-1}
                />

                <div className="w-12 h-12 rounded-xl bg-surface-container border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                  <UploadIcon className="w-5 h-5 text-white" />
                </div>

                <div className="space-y-1">
                  <p className="text-white font-semibold text-sm">Upload sneaker photo</p>
                  <p className="text-neutral-400 text-xs">Drag and drop or browse files</p>
                </div>

                <span className="text-[11px] font-mono text-neutral-500 uppercase">
                  JPG, PNG, WEBP up to 10MB
                </span>
              </button>

              {/* Camera Capture Zone */}
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                aria-label="Take a photo using camera"
                className="bg-surface-low border border-white/10 hover:border-white/30 rounded-xl p-8 cursor-pointer transition-all duration-200 group flex flex-col items-center justify-center text-center space-y-3 min-h-[240px] w-full"
              >
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileInputChange}
                  className="hidden"
                  aria-hidden="true"
                  tabIndex={-1}
                />

                <div className="w-12 h-12 rounded-xl bg-surface-container border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                  <Camera className="w-5 h-5 text-white" />
                </div>

                <div className="space-y-1">
                  <p className="text-white font-semibold text-sm">Take a photo</p>
                  <p className="text-neutral-400 text-xs">Use your mobile or web camera</p>
                </div>

                <span className="text-[11px] font-mono text-neutral-500 uppercase">
                  Direct camera capture
                </span>
              </button>
            </div>

            {activeError && (
              <div
                role="alert"
                className="bg-surface-low border border-error/40 rounded-xl p-4 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-xs">
                  <p className="text-error font-semibold uppercase">Invalid File</p>
                  <p className="text-neutral-400">{activeError}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Preview & Scanner Chamber */
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-5"
          >
            {/* Image Preview Box */}
            <div className="relative aspect-video max-h-[380px] w-full rounded-xl overflow-hidden bg-surface-low border border-white/15 flex items-center justify-center">
              <img
                src={preview}
                alt="Selected Sneaker"
                className={`w-full h-full object-contain p-4 transition-all duration-300 ${
                  loading ? 'opacity-70' : ''
                }`}
              />

              <ScannerOverlay
                isScanning={loading}
                phase={scanPhase}
                progress={uploadProgress}
              />
            </div>

            {/* Search Mode & Budget Input */}
            {!loading && (
              <div className="bg-surface-low border border-white/10 rounded-xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                    Search Mode
                  </span>
                  <div
                    role="group"
                    aria-label="Search mode"
                    className="inline-flex rounded-lg bg-surface-container border border-white/10 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setSearchMode('alternatives')}
                      aria-pressed={searchMode === 'alternatives'}
                      className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider transition-all ${
                        searchMode === 'alternatives'
                          ? 'bg-accent text-black font-bold'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Budget Alternatives
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchMode('similar')}
                      aria-pressed={searchMode === 'similar'}
                      className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider transition-all ${
                        searchMode === 'similar'
                          ? 'bg-accent text-black font-bold'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Visual Matches
                    </button>
                  </div>
                </div>

                {searchMode === 'alternatives' && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <div>
                      <label
                        htmlFor="max-price-input"
                        className="text-white text-sm font-semibold flex items-center gap-1.5"
                      >
                        <DollarSign className="w-4 h-4 text-white" />
                        <span>Maximum Budget (Optional)</span>
                      </label>
                      <p className="text-neutral-400 text-xs mt-0.5">
                        Leave blank to find pairs cheaper than the identified shoe, or set a custom cap.
                      </p>
                    </div>
                    <div className="relative w-full sm:w-56">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-mono text-sm">
                        ₹
                      </span>
                      <input
                        id="max-price-input"
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        placeholder="e.g. 5000"
                        value={maxPrice}
                        onChange={(e) => {
                          setMaxPrice(e.target.value);
                          if (validationError) setValidationError(null);
                        }}
                        className="w-full bg-surface-container border border-white/10 rounded-lg pl-7 pr-3 py-2 text-white font-mono text-sm placeholder:text-neutral-500 focus:outline-none focus:border-white/40 transition-colors"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error Message Display */}
            {activeError && (
              <div
                role="alert"
                className="bg-surface-low border border-error/40 rounded-xl p-4 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-xs">
                  <p className="text-error font-semibold uppercase">Scan Error</p>
                  <p className="text-neutral-400">{activeError}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <Button
                variant="secondary"
                onClick={handleClear}
                disabled={loading}
                className="flex-1 border border-white/10 bg-surface-low text-neutral-300 hover:text-white"
              >
                Clear
              </Button>
              {!loading && (
                <Button
                  onClick={handleInitiateScan}
                  className="flex-1 bg-accent text-black font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze Sneaker</span>
                </Button>
              )}
            </div>
          </motion.div>
        )}

        {/* Recent Scans History */}
        {scanHistory.length > 0 && !loading && (
          <div className="bg-surface-low border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white">
                <History className="w-3.5 h-3.5" />
                <span>Recent Scans</span>
              </div>
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-400 hover:text-white transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {scanHistory.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => {
                    loadHistoryItem(item);
                    navigate('/results');
                  }}
                  className="text-left p-3 rounded-lg bg-surface-container border border-white/10 hover:border-white/30 transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {item.responseData?.matched_sneaker?.name ||
                        item.scanMeta?.fileName ||
                        'Sneaker Scan'}
                    </p>
                    <p className="text-[11px] font-mono text-neutral-400">
                      {item.recommendations?.length || 0}{' '}
                      {item.scanMeta?.mode === 'alternatives' ? 'alternatives' : 'matches'}
                      {item.scanMeta?.maxPrice ? ` • ≤ ₹${item.scanMeta.maxPrice.toLocaleString()}` : ''}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono uppercase text-neutral-400 shrink-0">
                    View →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Photography Tips */}
        <div className="bg-surface-low border border-white/5 rounded-xl p-4 space-y-2 text-xs text-neutral-400">
          <p className="text-white font-semibold uppercase tracking-wider text-[11px]">
            Tips for best match results
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
            <p>• Clear lighting and visible side profile view</p>
            <p>• Single sneaker in the frame without clutter</p>
            <p>• High-resolution images give highest accuracy</p>
            <p>• Both brand new and worn sneaker photos work</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
