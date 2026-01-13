
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Mic, MicOff, MessageSquare, Loader2 } from 'lucide-react';
import { Path } from '../types';

interface VoiceInterfaceProps {
  isActive: boolean;
  onToggle: () => void;
  canvasPaths: Path[];
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ isActive, onToggle, canvasPaths }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const createBlob = (data: Float32Array) => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = useCallback(async () => {
    if (sessionRef.current) return;
    setIsConnecting(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current!.destination);
            
            // Initial greeting
            sessionPromise.then(session => {
                session.sendRealtimeInput({ 
                    media: { 
                        data: btoa('Jarvis, I am ready to draw.'), 
                        mimeType: 'text/plain' 
                    } 
                });
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.onended = () => sourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
            
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.outputTranscription) {
                setTranscription(prev => prev + message.serverContent!.outputTranscription!.text);
            }
            if (message.serverContent?.turnComplete) {
                setTranscription('');
            }
          },
          onerror: (e) => console.error('Jarvis encountered an error:', e),
          onclose: () => {
            console.log('Jarvis session closed.');
            sessionRef.current = null;
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `You are Jarvis, Tony Stark's AI. You are assisting a user who is drawing in the air using their finger. 
          Be sophisticated, witty, and helpful. You can't see the exact drawing yet but you know it's happening. 
          The user currently has ${canvasPaths.length} objects drawn. 
          Refer to them as 'Sir' or 'Ma'am'. Maintain the JARVIS persona at all times.`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }
          },
          outputAudioTranscription: {}
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start Jarvis:', err);
      setIsConnecting(false);
      onToggle();
    }
  }, [canvasPaths.length, onToggle]);

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (audioContextRef.current) audioContextRef.current.close();
    if (inputAudioContextRef.current) inputAudioContextRef.current.close();
  }, []);

  useEffect(() => {
    if (isActive) {
      startSession();
    } else {
      stopSession();
    }
    return () => stopSession();
  }, [isActive, startSession, stopSession]);

  return (
    <div className="flex flex-col items-center gap-4">
      {transcription && (
        <div className="bg-slate-900/80 backdrop-blur-md border border-cyan-500/30 p-3 rounded-lg text-sm max-w-md text-center animate-in fade-in slide-in-from-bottom-2">
           <span className="text-cyan-500/60 mr-2 uppercase text-[10px]">Jarvis:</span>
           {transcription}
        </div>
      )}
      
      <button
        onClick={onToggle}
        disabled={isConnecting}
        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
          isActive 
            ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)] scale-110' 
            : 'bg-slate-900 border-slate-700 hover:border-cyan-500/50'
        }`}
      >
        <div className={`absolute inset-0 rounded-full border-2 border-cyan-500/30 ${isActive ? 'animate-ping' : 'hidden'}`} />
        {isConnecting ? (
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
        ) : isActive ? (
          <Mic className="w-8 h-8 text-cyan-400" />
        ) : (
          <MicOff className="w-8 h-8 text-slate-500" />
        )}
      </button>
      
      <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-cyan-400/60">
        {isConnecting ? 'Initializing Neural Link...' : isActive ? 'Audio Link Established' : 'Voice Offline'}
      </div>
    </div>
  );
};
