"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Phone, Calendar, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ReportPage({ params }: { params: { callId: string } }) {
    const [callData, setCallData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCallData = async () => {
            const { data, error } = await supabase
                .from('calls')
                .select('*')
                .eq('call_id', params.callId)
                .single();

            if (data) {
                setCallData(data);
            }
            setLoading(false);
        };

        fetchCallData();
    }, [params.callId]);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Report...</div>;
    if (!callData) return <div className="min-h-screen flex items-center justify-center">Report not found.</div>;

    const { scores, transcript } = callData;
    const overallScore = scores.overall_score || 0;

    return (
        <div className="min-h-screen bg-background p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-bold mb-2">Call Scorecard</h1>
                        <div className="flex items-center gap-4 text-muted-foreground">
                            <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {params.callId}</span>
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(callData.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-sm text-muted-foreground">Overall Score</p>
                            <p className={`text-4xl font-bold ${overallScore >= 80 ? 'text-green-500' : overallScore >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
                                {overallScore}/100
                            </p>
                        </div>
                        <div className="w-20 h-20 relative flex items-center justify-center">
                            {/* Simple Circular Progress Placeholder */}
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted/20" />
                                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent"
                                    strokeDasharray={226}
                                    strokeDashoffset={226 - (226 * overallScore) / 100}
                                    className={`${overallScore >= 80 ? 'text-green-500' : overallScore >= 60 ? 'text-yellow-500' : 'text-red-500'}`}
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Left Column: Scores */}
                    <div className="md:col-span-2 space-y-6">
                        <Card className="glass-card">
                            <CardHeader>
                                <CardTitle>Performance Breakdown</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {Object.entries(scores.scores).map(([key, value]: [string, any]) => (
                                    <div key={key} className="space-y-2">
                                        <div className="flex justify-between items-center capitalize">
                                            <span className="font-medium">{key.replace('_', ' ')}</span>
                                            <span className="font-mono font-bold">{value}/10</span>
                                        </div>
                                        <Progress value={value * 10} className="h-2" />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="glass-card">
                            <CardHeader>
                                <CardTitle>AI Analysis</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2 text-green-500"><CheckCircle2 className="w-5 h-5" /> Strengths</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                                        {scores.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                    </ul>
                                </div>
                                <Separator />
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2 text-red-500"><AlertCircle className="w-5 h-5" /> Areas for Improvement</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                                        {scores.improvements?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Transcript */}
                    <div className="space-y-6">
                        <Card className="glass-card h-[600px] flex flex-col">
                            <CardHeader>
                                <CardTitle>Transcript</CardTitle>
                                <CardDescription>Full conversation log</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 overflow-y-auto space-y-4 pr-4">
                                {transcript?.map((entry: any, i: number) => (
                                    <div key={i} className={`flex flex-col ${entry.role === 'user' ? 'items-end' : 'items-start'}`}>
                                        <div className={`max-w-[85%] p-3 rounded-lg text-sm ${entry.role === 'user'
                                                ? 'bg-primary text-primary-foreground rounded-br-none'
                                                : 'bg-muted text-muted-foreground rounded-bl-none'
                                            }`}>
                                            {entry.content}
                                        </div>
                                        <span className="text-xs text-muted-foreground mt-1 capitalize">{entry.role === 'user' ? 'Patient' : 'Receptionist'}</span>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                </div>
            </div>
        </div>
    );
}
