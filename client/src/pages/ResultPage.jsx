import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle2, ChevronLeft, MessageSquare, Award, Star, Loader2, Bookmark, LayoutGrid, LucideSquareDot } from 'lucide-react';
import { motion } from 'framer-motion';

const ResultPage = () => {
    const { id: submissionId } = useParams();
    const navigate = useNavigate();
    const [submission, setSubmission] = useState(null);
    const [assignment, setAssignment] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const sRes = await api.get(`/submissions/${submissionId}`);
                const aRes = await api.get(`/assignments/${sRes.data.assignmentId}`);
                setSubmission(sRes.data);
                setAssignment(aRes.data);
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        fetchData();
    }, [submissionId]);

    if (isLoading) return <div className="p-20 text-center text-slate-400 font-black text-xl uppercase tracking-widest animate-pulse">Retreiving Report...</div>;

    const percentage = Math.round((submission.marks / assignment.maxMarks) * 100);
    const isPassed = percentage >= 40;

    return (
        <div className="w-full max-w-5xl mx-auto py-10 px-8">
            <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-700/50 pb-10">
                <div className="space-y-4">
                    <button onClick={() => navigate('/student-dashboard')} className="flex items-center gap-2 text-primary-400 font-bold hover:text-primary-300 transition-all mb-4">
                        <ChevronLeft size={20} /> Back to Dashboard
                    </button>
                    <h1 className="text-5xl font-black text-white leading-tight">Statement of Results</h1>
                    <div className="flex items-center gap-4 text-slate-400 text-sm font-black uppercase tracking-widest">
                        <span className="bg-slate-900 px-4 py-1.5 rounded-full border border-slate-700">{assignment.title}</span>
                    </div>
                </div>
                
                <div className="flex flex-col items-center gap-4 bg-slate-900 border-2 border-slate-700 p-8 rounded-3xl shadow-2xl min-w-[240px]">
                    <div className={`text-6xl font-black leading-none ${isPassed ? 'text-green-400' : 'text-red-400'}`}>
                        {submission.marks}
                        <span className="text-3xl text-slate-700"> / {assignment.maxMarks}</span>
                    </div>
                    <p className={`text-sm font-black uppercase tracking-widest px-4 py-1 rounded-full ${isPassed ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'}`}>
                        {isPassed ? 'Pass Confirmed' : 'Re-attempt Advisable'}
                    </p>
                </div>
            </header>

            <div className="grid md:grid-cols-2 gap-10">
                <section className="bg-slate-800 rounded-3xl p-10 border border-slate-700 shadow-xl shadow-black/30 group hover:border-primary-500/20 transition-all flex flex-col">
                    <h2 className="text-primary-400 font-black uppercase tracking-widest text-sm mb-10 flex items-center gap-3 italic">
                        <Award size={22} className="text-primary-500" /> Professional Feedback
                    </h2>
                    <div className="flex-grow flex flex-col items-center justify-center space-y-8 bg-slate-900/50 p-10 rounded-3xl shadow-inner border border-slate-700/50">
                        <MessageSquare size={54} className="text-slate-700 drop-shadow-lg" />
                        <p className="text-slate-300 text-2xl font-bold italic leading-relaxed text-center group-hover:text-white transition-colors tracking-wide">
                            "{submission.feedback || 'No comments provided by the evaluator.'}"
                        </p>
                    </div>
                </section>

                <section className="space-y-10">
                    <div className="bg-slate-800 rounded-3xl p-10 border border-slate-700 shadow-xl shadow-black/30 group hover:border-primary-500/20 transition-all">
                        <h2 className="text-primary-400 font-black uppercase tracking-widest text-sm mb-8 flex items-center gap-3 italic">
                            <Star size={22} className="text-primary-500" /> Evaluation Breakdown
                        </h2>
                        <div className="space-y-8">
                            <div className="flex justify-between items-center bg-slate-900 px-6 py-4 rounded-2xl border border-slate-700/50">
                                <span className="text-slate-400 font-black text-xs uppercase tracking-widest">Achieved Outcome</span>
                                <span className="text-xl font-black text-white">{percentage}% Compliance</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-900 px-6 py-4 rounded-2xl border border-slate-700/50">
                                <span className="text-slate-400 font-black text-xs uppercase tracking-widest">Grading Scale</span>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <div 
                                            key={s} 
                                            className={`w-4 h-4 rounded-full border-2 ${percentage >= s * 20 ? 'bg-primary-500 border-primary-400 glow-primary' : 'border-slate-800 bg-slate-950'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-primary-600/5 border border-primary-500/30 p-10 rounded-3xl flex flex-col items-center gap-6 shadow-sm group">
                        <CheckCircle2 size={48} className="text-primary-500 animate-pulse" />
                        <p className="text-sm font-bold text-slate-500 leading-relaxed text-center uppercase tracking-widest group-hover:text-slate-300 transition-colors">
                            The original copy of your submission is archived for academic integrity. 
                            Contact the Faculty Board for detailed rubrics.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ResultPage;
