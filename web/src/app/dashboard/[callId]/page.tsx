"use client"

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, Mic, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base64ToUint8Array, decodeMuLaw, convertInt16ToFloat32 } from "@/lib/audio-utils";
import { useRouter } from "next/navigation";

export default function DashboardPage({ params }: { params: { callId: string } }) {
  const router = useRouter();
  const [status, setStatus] = useState("Connecting...");
  const [isConnected, setIsConnected] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  useEffect(() => {
    // Initialize Audio Context
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();

    // Connect to WebSocket
    const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:8080';
    const wsUrl = serverUrl.replace('http', 'ws') + '/client-stream';

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to client stream');
      setIsConnected(true);
      setStatus("Connected - Waiting for audio...");
    };

    ws.onmessage = async (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'audio') {
        setStatus("Live Call in Progress");
        playAudio(data.payload, data.source);
        visualizeAudio();
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      setStatus("Call Ended");
      // Redirect to report after a short delay
      setTimeout(() => {
        router.push(`/report/${params.callId}`);
      }, 3000);
    };

    return () => {
      ws.close();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [params.callId, router]);

  const playAudio = (base64Data: string, source: 'ai' | 'human') => {
    if (!audioContextRef.current) return;

    const ctx = audioContextRef.current;
    const uint8 = base64ToUint8Array(base64Data);

    let float32: Float32Array;

    if (source === 'human') {
      // Human is G.711 mu-law (8kHz)
      const pcm = decodeMuLaw(uint8);
      float32 = convertInt16ToFloat32(pcm);
    } else {
      // AI is PCM16 (24kHz)
      const int16 = new Int16Array(uint8.buffer);
      float32 = convertInt16ToFloat32(int16);
    }

    const buffer = ctx.createBuffer(1, float32.length, source === 'human' ? 8000 : 24000);
    buffer.getChannelData(0).set(float32);

    const sourceNode = ctx.createBufferSource();
    sourceNode.buffer = buffer;
    sourceNode.connect(ctx.destination);

    const currentTime = ctx.currentTime;
    if (nextStartTimeRef.current < currentTime) {
      nextStartTimeRef.current = currentTime;
    }

    sourceNode.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;
  };

  const visualizeAudio = () => {
    // Placeholder for visualization
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Live Call Dashboard</h1>
            <p className="text-muted-foreground">Call ID: {params.callId}</p>
          </div>
          <Badge variant="outline" className={`text-lg px-4 py-2 border-primary/50 ${isConnected ? 'text-green-500 bg-green-500/10' : 'text-yellow-500 bg-yellow-500/10'} animate-pulse`}>
            <span className="relative flex h-3 w-3 mr-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isConnected ? 'bg-green-500' : 'bg-yellow-500'} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${isConnected ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
            </span>
            {status}
          </Badge>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Visualizer Area */}
          <Card className="md:col-span-2 glass-card border-primary/20 h-[400px] flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-primary" />
                Live Audio Stream
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex items-center justify-center bg-black/20 m-4 rounded-xl border border-white/5 relative overflow-hidden">
              {/* Placeholder for Canvas Visualizer */}
              <div className="flex items-center gap-1">
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 bg-primary/50 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 60 + 20}%`,
                      animationDelay: `${i * 0.05}s`
                    }}
                  />
                ))}
              </div>
              <p className="absolute bottom-4 text-sm text-muted-foreground">Listening to call...</p>
            </CardContent>
          </Card>

          {/* Controls & Status */}
          <div className="space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Call Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-mono text-xl">00:00</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Phase</span>
                  <Badge variant="secondary">{isConnected ? 'Live' : 'Ended'}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Mic className="w-4 h-4 mr-2" /> Mute Audio
                </Button>
                <Button variant="destructive" className="w-full justify-start" onClick={() => wsRef.current?.close()}>
                  <Square className="w-4 h-4 mr-2" /> End Test
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
