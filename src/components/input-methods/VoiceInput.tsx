import React, { useState, useEffect } from 'react';
import { Mic, MicOff, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';

interface VoiceInputProps {
  onResult: (transcript: string) => void;
  onStop: () => void;
}

export function VoiceInput({ onResult, onStop }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  // We'll always use the demo mode for consistent behavior
  const [isSupported, setIsSupported] = useState(false);

  // Mock voice recognition
  const handleMockRecognition = () => {
    setIsListening(true);
    setTranscript('');
    
    const mockPhrases = [
      "Aspirin", 
      "Lisinopril", 
      "Metformin", 
      "Atorvastatin",
      "Simvastatin",
      "Omeprazole"
    ];
    
    const randomPhrase = mockPhrases[Math.floor(Math.random() * mockPhrases.length)];
    
    setTimeout(() => {
      setTranscript(randomPhrase);
      setIsListening(false);
    }, 2000);
  };
  
  const handleSubmit = () => {
    if (transcript) {
      onResult(transcript);
    }
  };

  const handleReset = () => {
    setTranscript('');
    handleMockRecognition();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-red-600 animate-pulse' : 'bg-gray-300'}`}></div>
        <span className="text-sm font-medium">
          {isListening ? 'Listening...' : transcript ? 'Ready' : 'Click to start'}
        </span>
      </div>
      
      <div className="p-3 rounded-md border bg-gray-50 min-h-10">
        {transcript || (isListening ? "Say a medication name..." : "No speech detected")}
      </div>
      
      <div className="flex gap-2 justify-between">
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          className="flex items-center gap-1.5"
          onClick={handleMockRecognition}
          disabled={isListening}
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4" />
              Listening...
            </>
          ) : (
            <>
              <Mic className="h-4 w-4" />
              Start Demo
            </>
          )}
        </Button>
        
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onStop}>
            Cancel
          </Button>
          {transcript && !isListening && (
            <>
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Reset
              </Button>
              <Button type="button" size="sm" onClick={handleSubmit} className="flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4" />
                Use This
              </Button>
            </>
          )}
        </div>
      </div>
      
      <p className="text-xs text-amber-500">
        Note: This is a demo version with simulated voice recognition.
      </p>
    </div>
  );
} 