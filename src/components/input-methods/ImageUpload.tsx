import React, { useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Camera, FileText, Upload, XCircle } from 'lucide-react';

interface ImageUploadProps {
  onImageCapture: (imageData: string) => void;
  onCancel: () => void;
  isProcessing: boolean;
  processingProgress: number;
}

export function ImageUpload({ 
  onImageCapture, 
  onCancel, 
  isProcessing, 
  processingProgress 
}: ImageUploadProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [ocrResult, setOcrResult] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);

  // Handle file upload
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      processImage(result);
    };
    reader.onerror = () => {
      setError('Error reading file');
    };
    reader.readAsDataURL(file);
  };

  // Open file selector
  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Activate camera
  const handleCameraButtonClick = async () => {
    try {
      if (isCameraActive) {
        // Stop camera if already active
        stopCamera();
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera access is not supported by your browser');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
        setCameraStream(stream);
        setError(null);
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setError('Could not access the camera');
    }
  };

  // Take picture from camera
  const handleTakePicture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert canvas to data URL
        const imageData = canvas.toDataURL('image/jpeg');
        setImagePreview(imageData);
        stopCamera();
        processImage(imageData);
      }
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  // Process image with mock OCR
  const processImage = (imageData: string) => {
    setIsOcrProcessing(true);
    setOcrProgress(0);
    
    // Simulate OCR processing with a timer
    const interval = setInterval(() => {
      setOcrProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          
          // Simulate finding medications in the image
          setTimeout(() => {
            setIsOcrProcessing(false);
            const mockResult = "PRESCRIPTION\nPatient: John Doe\nMedication: Metformin 500mg\nTake 1 tablet twice daily";
            setOcrResult(mockResult);
            
            // Notify parent component
            onImageCapture(imageData);
          }, 500);
          
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium mb-1">Upload or Take Prescription Photo</div>

      {/* Camera view */}
      {isCameraActive && (
        <div className="relative rounded-lg overflow-hidden bg-black">
          <video 
            ref={videoRef} 
            className="w-full h-48 object-cover"
            autoPlay 
            playsInline 
          />
          <div className="absolute bottom-2 left-0 right-0 flex justify-center">
            <Button 
              type="button"
              onClick={handleTakePicture}
              className="rounded-full bg-white text-gray-800 hover:bg-gray-200 border-2 border-gray-300"
              size="sm"
            >
              <Camera className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

      {/* Hidden canvas for capturing photos */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Image preview */}
      {imagePreview && !isCameraActive && (
        <div className="rounded-lg overflow-hidden">
          <img 
            src={imagePreview} 
            alt="Prescription" 
            className="w-full max-h-48 object-contain bg-gray-100"
          />
        </div>
      )}

      {/* OCR Progress */}
      {isOcrProcessing && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Processing image...</span>
            <span>{ocrProgress}%</span>
          </div>
          <Progress value={ocrProgress} className="h-2" />
          <p className="text-xs text-gray-500">Analyzing prescription for medication names...</p>
        </div>
      )}

      {/* OCR Result */}
      {ocrResult && !isOcrProcessing && (
        <div className="p-2 bg-gray-50 rounded-md border text-sm max-h-32 overflow-y-auto">
          <p className="font-medium text-xs text-gray-500 mb-1">Detected Text:</p>
          <p className="whitespace-pre-line">{ocrResult}</p>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="p-2 bg-red-50 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Upload controls */}
      {!isCameraActive && !isOcrProcessing && !ocrResult && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mb-3">
            <FileText className="h-6 w-6 text-purple-600" />
          </div>
          <p className="text-sm text-gray-600 mb-3">Upload or take a photo of your prescription</p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button 
              type="button"
              variant="outline"
              size="sm"
              className="flex items-center gap-1.5"
              onClick={handleCameraButtonClick}
            >
              <Camera className="h-4 w-4 mr-1" />
              Take Photo
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex items-center gap-1.5"
              onClick={handleFileButtonClick}
            >
              <Upload className="h-4 w-4 mr-1" />
              Upload File
            </Button>
          </div>
        </div>
      )}

      {/* Bottom actions */}
      {(imagePreview || ocrResult || isOcrProcessing) && (
        <div className="flex justify-end border-t pt-3">
          <Button 
            type="button" 
            variant="outline" 
            size="sm" 
            onClick={onCancel}
            className="flex items-center gap-1.5"
          >
            <XCircle className="h-4 w-4" />
            Close
          </Button>
        </div>
      )}
      
      {/* Demo note */}
      <p className="text-xs text-amber-500">
        Note: This is a demo version with simulated OCR processing.
      </p>
    </div>
  );
} 