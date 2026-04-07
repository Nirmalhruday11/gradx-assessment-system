import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ShieldAlert, CheckCircle, Save, Loader2, AlertCircle, Bookmark, Star, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const EvaluationPage = () => {
    const { submissionId } = useParams();
    const navigate = useNavigate();
    const [submission, setSubmission] = useState(null);
    const [assignment, setAssignment] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [violationCount, setViolationCount] = useState(0);
    const [evaluation, setEvaluation] = useState({ marks: 0, feedback: '' });
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const sRes = await api.get(`/submissions/${submissionId}`);
                setSubmission(sRes.data);
                setEvaluation({ marks: sRes.data.marks || 0, feedback: sRes.data.feedback || '' });

                const [aRes, qRes, vRes] = await Promise.all([
                    api.get(`/assignments/${sRes.data.assignmentId}`),
                    api.get(`/questions/assignment/${sRes.data.assignmentId}`),
                    api.get(`/malpractice/count?studentId=${sRes.data.studentId}&assignmentId=${sRes.data.assignmentId}`)
                ]);
                setAssignment(aRes.data);
                setQuestions(qRes.data);
                setViolationCount(vRes.data);
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        fetchData();
    }, [submissionId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post(`/evaluate/${submissionId}`, evaluation);
            navigate('/teacher-dashboard');
        } catch (err) { console.error(err); }
        finally { setIsSubmitting(false); }
    };

    if (isLoading) return <div className="p-20 text-center text-slate-400 font-bold text-xl uppercase tracking-widest animate-pulse">Intake Pipeline Initializing...</div>;

    return (
        <div className="w-full max-w-7xl mx-auto py-10 px-8">
            <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-700/50 pb-10">
                <div className="space-y-3">
                    <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-primary-400 font-bold hover:text-primary-300 transition-all mb-4">
                        <ChevronLeft size={20} /> Back to Dashboard
                    </button>
                    <h1 className="text-4xl font-black text-white leading-tight">Evaluation Report</h1>
                    <div className="flex flex-wrap items-center gap-4 text-slate-400 text-sm font-black uppercase tracking-widest">
                        <span className="bg-slate-900 px-4 py-1.5 rounded-full border border-slate-700">{assignment.title}</span>
                        <span className="text-primary-500">Student: {submission.studentName}</span>
                    </div>
                </div>
                
                <div className={`p-6 rounded-3xl border-2 flex items-center gap-4 shadow-2xl transition-all ${violationCount > 0 ? 'bg-red-500/10 border-red-500/30 text-red-500 animate-pulse' : 'bg-green-500/10 border-green-500/30 text-green-500'}`}>
                    <ShieldAlert size={36} />
                    <div>
                        <p className="text-xs font-black uppercase tracking-widest mb-1">Integrity Analysis</p>
                        <p className="text-2xl font-black leading-none">{violationCount} Violations Logged</p>
                    </div>
                </div>
            </header>

            <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                    <section className="bg-slate-800 rounded-3xl p-10 border border-slate-700 shadow-xl shadow-black/30">
                        <h2 className="text-primary-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-3 italic">
                            <Bookmark size={18} /> Student Submission
                        </h2>
                        <div className="space-y-8 h-[600px] overflow-y-auto custom-scrollbar pr-4">
                            {questions.map((q, idx) => {
                                const ans = submission.answers?.[q.id];
                                return (
                                    <div key={q.id} className="bg-slate-900/50 p-6 rounded-2xl border-2 border-slate-700/50">
                                        <div className="flex items-center gap-3 mb-4">
                                            <span className="text-xs font-black px-3 py-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700">Q{idx + 1}: {q.type}</span>
                                            <span className="text-xs text-slate-500 font-bold">{q.marks} marks</span>
                                        </div>
                                        <h3 className="text-white font-bold text-lg mb-4">{q.questionText}</h3>
                                        
                                        <div className="mt-4 p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
                                            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Student Response:</p>
                                            
                                            {q.type === 'MCQ' && (
                                                <div className="space-y-2">
                                                    {q.options?.map((opt, i) => (
                                                        <div key={i} className={`p-3 rounded-lg text-sm flex items-center gap-3 ${ans?.selectedOptionIndex === i ? 'bg-primary-600/20 border border-primary-500/50 text-white' : 'bg-slate-900/50 text-slate-500'}`}>
                                                            <span className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center text-xs font-bold">{String.fromCharCode(65 + i)}</span>
                                                            {opt}
                                                            {q.correctOptionIndex === i && <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-black uppercase ml-auto">Correct Answer</span>}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {q.type === 'TRUE_FALSE' && (
                                                <div className="flex gap-4">
                                                    {[true, false].map(val => (
                                                        <div key={String(val)} className={`flex-1 p-4 rounded-xl text-center font-bold border ${ans?.selectedAnswer === val ? (val ? 'bg-green-600/20 border-green-500/50 text-green-400' : 'bg-red-600/20 border-red-500/50 text-red-400') : 'bg-slate-900/50 text-slate-600 border-slate-800'}`}>
                                                            {val ? 'TRUE' : 'FALSE'}
                                                            {q.correctAnswer === val && <p className="text-[10px] opacity-60">CORRECT</p>}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {q.type === 'SHORT_ANSWER' && (
                                                <div className="text-white font-medium italic">
                                                    {ans?.textAnswer || <span className="text-slate-600 italic">No answer provided</span>}
                                                    <div className="mt-4 pt-4 border-t border-slate-800/50">
                                                        <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Expected Key Phrases:</p>
                                                        <p className="text-xs text-green-400/70">{q.expectedAnswer}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {q.type === 'CODING' && (
                                                <div className="space-y-3">
                                                    <pre className="bg-slate-950 p-4 rounded-lg text-sm text-emerald-400 font-mono overflow-x-auto">
                                                        {ans?.code || '// No code submitted'}
                                                    </pre>
                                                    <div className="flex gap-2 text-[10px] font-black uppercase">
                                                        <span className="bg-slate-800 px-2 py-1 rounded text-slate-400">{ans?.language || 'Unknown Lang'}</span>
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {!ans && <p className="text-red-400/50 italic text-sm">Question skipped or not attempted.</p>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>

                <aside className="space-y-10">
                    <section className="bg-slate-800 rounded-3xl p-10 border border-slate-700 shadow-xl shadow-black/30 group hover:border-primary-500/30 transition-all">
                        <h2 className="text-primary-400 font-black uppercase tracking-widest text-sm mb-8 flex items-center gap-3 italic">
                            <Star size={18} /> Grading Command
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center px-1">
                                    <label className="text-sm font-black text-slate-400 uppercase tracking-widest">Assigned Score</label>
                                    <span className="text-xs font-black text-slate-500 italic">Scale: 0 - {assignment.maxMarks}</span>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        max={assignment.maxMarks}
                                        className="w-full bg-slate-900/80 border-2 border-slate-700 rounded-2xl p-6 text-white text-4xl font-black focus:outline-none focus:border-primary-500 transition-all shadow-inner placeholder:text-slate-800"
                                        placeholder="00"
                                        value={evaluation.marks}
                                        onChange={(e) => setEvaluation({ ...evaluation, marks: parseInt(e.target.value) })}
                                    />
                                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-700 font-black text-2xl">/ {assignment.maxMarks}</span>
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1">Feedback / Remarks</label>
                                <textarea 
                                    className="w-full bg-slate-900/80 border-2 border-slate-700 rounded-2xl p-6 text-white h-48 focus:outline-none focus:border-primary-500 transition-all font-medium text-lg leading-relaxed placeholder:text-slate-800 italic"
                                    placeholder="Write formal feedback for the student..."
                                    value={evaluation.feedback}
                                    onChange={(e) => setEvaluation({ ...evaluation, feedback: e.target.value })}
                                />
                            </div>

                            <button 
                                disabled={isSubmitting}
                                className="w-full bg-primary-600 hover:bg-primary-500 text-white py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all disabled:opacity-50 shadow-2xl shadow-primary-500/20 active:scale-95 border-b-4 border-primary-700 hover:border-primary-600"
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" /> : <Save size={24} />}
                                <span>Commit Grades</span>
                            </button>
                        </form>
                    </section>

                    <div className="bg-slate-900 border border-slate-700/50 p-8 rounded-3xl flex items-start gap-4">
                        <AlertCircle className="text-slate-500 shrink-0" size={24} />
                        <p className="text-xs font-bold text-slate-500 leading-relaxed uppercase tracking-tighter">
                            Once grades are committed, they will be instantly visible in the Student's Private Dashboard without further intervention.
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default EvaluationPage;
