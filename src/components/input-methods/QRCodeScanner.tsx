import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { Scan, Camera, XCircle } from 'lucide-react';
import dynamic from 'next/dynamic';

// We'll use a fallback implementation since react-qr-reader has compatibility issues
// with newer React versions
interface QRCodeScannerProps {
  onResult: (result: string) => void;
  onCancel: () => void;
}

export function QRCodeScanner({ onResult, onCancel }: QRCodeScannerProps) {
  const [hasCamera, setHasCamera] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Use fallback mode by default due to react-qr-reader compatibility issues
  const [fallbackActive, setFallbackActive] = useState(true);

  // Check for camera access and availability
  useEffect(() => {
    // Check if the browser supports navigator.mediaDevices
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasCamera(false);
      setError('Your browser does not support camera access');
      return;
    }
    
    // Try to access the camera
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(() => {
        setHasCamera(true);
        setPermissionGranted(true);
      })
      .catch((err) => {
        console.error('Camera access error:', err);
        if (err.name === 'NotAllowedError') {
          setPermissionGranted(false);
          setError('Camera access denied. Please allow camera access to scan codes');
        } else {
          setHasCamera(false);
          setError('Could not access the camera');
        }
      });
  }, []);

  // Fallback mock detection for demo/testing
  const simulateScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      // Simulate finding a medication barcode
      onResult("NDC:0074-3799-13 Metformin HCL 500mg");
    }, 2000);
  };

  return (
    <div className="space-y-3">
      {/* Fallback/demo scanner UI */}
      <div className="space-y-3">
        <div className="relative bg-black rounded-lg overflow-hidden" style={{ height: '200px' }}>
          <div className="absolute inset-0 bg-gray-800 flex items-center justify-center flex-col gap-3">
            {error && (
              <div className="bg-red-800/50 text-white px-3 py-2 rounded max-w-xs text-center text-sm">
                {error}
              </div>
            )}
            
            {scanning ? (
              <div className="text-center">
                <div className="w-32 h-32 border-2 border-blue-500 rounded-lg mx-auto relative">
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-blue-500 animate-scan"></div>
                </div>
                <p className="text-white mt-2">Scanning...</p>
              </div>
            ) : (
              <Button 
                onClick={simulateScan} 
                variant="outline" 
                className="bg-gray-700 hover:bg-gray-600 text-white border-none"
              >
                <Scan className="mr-2 h-4 w-4" />
                Demo Scan
              </Button>
            )}
          </div>
        </div>
        
        <div className="flex justify-between">
          <p className="text-xs text-amber-500">
            Demo mode active - using simulated barcode scanning
          </p>
          <Button 
            type="button" 
            variant="outline" 
            className="flex items-center gap-1.5"
            onClick={onCancel}
          >
            <XCircle className="h-4 w-4" />
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
} 