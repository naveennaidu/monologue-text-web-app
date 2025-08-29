'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { AudioRecorder } from '@/lib/audioRecorder';
import { sendAudioToEnterpriseDictate } from '@/lib/api';
import AudioVisualizer from '@/components/AudioVisualizer';

interface AudioRecorderButtonProps {
  onTranscriptionReceived: (text: string) => void;
  apiKey: string;
  apiUrl: string;
}

export default function AudioRecorderButton({ 
  onTranscriptionReceived, 
  apiKey, 
  apiUrl 
}: AudioRecorderButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const recorderRef = useRef<AudioRecorder | null>(null);

  useEffect(() => {
    recorderRef.current = new AudioRecorder();
  }, []);

  const handleStartRecording = async () => {
    try {
      setError(null);
      if (!recorderRef.current) {
        recorderRef.current = new AudioRecorder();
      }
      const mediaStream = await recorderRef.current.startRecording();
      setStream(mediaStream);
      setIsRecording(true);
    } catch (err) {
      setError('Failed to start recording. Please check microphone permissions.');
      console.error(err);
    }
  };

  const handleStopRecording = async () => {
    try {
      if (!recorderRef.current) return;
      
      setIsRecording(false);
      setIsProcessing(true);
      setStream(null);
      
      const audioBlob = await recorderRef.current.stopRecording();
      
      // Send to enterprise dictate endpoint
      const response = await sendAudioToEnterpriseDictate(audioBlob, apiKey, apiUrl);
      
      if (response.text) {
        onTranscriptionReceived(response.text);
      }
      
      setIsProcessing(false);
    } catch (err) {
      setError('Failed to process audio. Please check your API settings.');
      console.error(err);
      setIsProcessing(false);
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={handleToggleRecording}
        disabled={isProcessing}
        className={`
          relative p-6 rounded-full transition-all duration-300 transform
          ${isRecording 
            ? 'bg-red-500 hover:bg-red-600 scale-110 animate-pulse' 
            : 'bg-blue-500 hover:bg-blue-600 hover:scale-105'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
          text-white shadow-lg hover:shadow-xl
        `}
      >
        {isProcessing ? (
          <Loader2 className="w-8 h-8 animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-8 h-8" />
        ) : (
          <Mic className="w-8 h-8" />
        )}
      </button>
      
      <AudioVisualizer isRecording={isRecording} stream={stream} />
      
      <div className="text-center">
        {isRecording && (
          <p className="text-red-500 font-medium animate-pulse">Recording...</p>
        )}
        {isProcessing && (
          <p className="text-blue-500 font-medium">Processing...</p>
        )}
        {error && (
          <p className="text-red-500 text-sm mt-2">{error}</p>
        )}
        {!isRecording && !isProcessing && (
          <p className="text-gray-600 text-sm">Click to start recording</p>
        )}
      </div>
    </div>
  );
}