import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Clock, Save, Loader2, CheckCircle2, Code, ChevronLeft, ChevronRight, AlertTriangle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Editor from '@monaco-editor/react';

const LANG_MAP = { JAVA: 'java', PYTHON: 'python', CPP: 'cpp', ALL: 'java' };

const AssignmentPage = () => {
    const { id: assignmentId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [assignment, setAssignment] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentQ, setCurrentQ] = useState(0);
    const [responses, setResponses] = useState({});
    const [submissionId, setSubmissionId] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);
    const [violations, setViolations] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showViolation, setShowViolation] = useState(false);
    const [codeLang, setCodeLang] = useState('JAVA');
    const [codeRunResult, setCodeRunResult] = useState(null);
    const [isRunning, setIsRunning] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

    // Setup
    useEffect(() => {
        const start = async () => {
            try {
                const [aRes, qRes] = await Promise.all([
                    api.get(`/assignments/${assignmentId}`),
                    api.get(`/questions/assignment/${assignmentId}`)
                ]);
                setAssignment(aRes.data);
                setQuestions(qRes.data);
                if (qRes.data.length > 0) {
                    const remaining = Math.max(0, Math.floor((aRes.data.deadline - Date.now()) / 1000));
                    setTimeLeft(remaining);
                    const sRes = await api.post('/submissions/start', { assignmentId, studentId: user.id, studentName: user.name, status: 'STARTING' });
                    setSubmissionId(sRes.data);
                }
            } catch (err) { 
                console.error(err); 
                toast.error("Could not start assessment: " + (err.response?.data || err.message));
                navigate('/student-dashboard'); 
            }
            finally { setIsLoading(false); }
        };
        start();
    }, [assignmentId, user.id]);

    // Anti-Malpractice
    useEffect(() => {
        if (questions.length === 0) return;
        const handle = async (type) => {
            setViolations(v => v + 1);
            setShowViolation(true);
            setTimeout(() => setShowViolation(false), 3000);
            try { await api.post('/malpractice/log', { studentId: user.id, assignmentId }); } catch (e) {}
        };
        const vis = () => { if (document.visibilityState === 'hidden') handle('TAB'); };
        const blur = () => handle('BLUR');
        const ctx = (e) => e.preventDefault();
        const key = (e) => {
            if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'p', 'x'].includes(e.key.toLowerCase())) { e.preventDefault(); handle('KEY'); }
        };
        window.addEventListener('visibilitychange', vis);
        window.addEventListener('blur', blur);
        window.addEventListener('contextmenu', ctx);
        window.addEventListener('keydown', key);
        return () => { window.removeEventListener('visibilitychange', vis); window.removeEventListener('blur', blur); window.removeEventListener('contextmenu', ctx); window.removeEventListener('keydown', key); };
    }, [assignmentId, user.id, questions.length]);

    // Auto-submit on violations
    useEffect(() => { if (violations >= 3) { toast.error("Max violations! Auto-submitting."); executeSubmit(); } }, [violations]);

    // Timer
    useEffect(() => {
        if (questions.length === 0) return;
        if (timeLeft === null || timeLeft <= 0) { if (timeLeft === 0) executeSubmit(); return; }
        const t = setInterval(() => setTimeLeft(v => v - 1), 1000);
        return () => clearInterval(t);
    }, [timeLeft, questions.length]);

    // Auto-save every 30s
    useEffect(() => {
        if (questions.length === 0) return;
        const t = setInterval(() => handleAutoSave(), 30000);
        return () => clearInterval(t);
    }, [responses, questions.length]);

    const handleAutoSave = async () => {
        if (!submissionId || isSubmitting) return;
        setIsSaving(true);
        try { await api.post('/submissions/submit', { id: submissionId, assignmentId, studentId: user.id, answers: responses, status: 'STARTING' }); }
        catch (e) {} finally { setIsSaving(false); }
    };

    const handleSubmit = (e) => {
        e?.preventDefault();
        setShowConfirmSubmit(true);
    };

    const executeSubmit = async () => {
        setIsSubmitting(true);
        setShowConfirmSubmit(false);
        try {
            // Grade all responses
            const gradePromises = Object.entries(responses).map(([qId, resp]) =>
                api.post('/grading/submit', { ...resp, questionId: qId, submissionId: `${user.id}_${assignmentId}` })
            );
            const gradeResults = await Promise.all(gradePromises);
            const totalMarks = gradeResults.reduce((sum, r) => sum + (r.data.marksAwarded || 0), 0);

            await api.post('/submissions/submit', {
                id: submissionId, assignmentId, studentId: user.id, studentName: user.name,
                answers: responses, status: 'SUBMITTED', submittedAt: Date.now(), marks: totalMarks
            });
            toast.success("Assessment submitted successfully");
            navigate('/student-dashboard');
        } catch (err) { 
            console.error(err); 
            toast.error("Failed to submit assessment");
            setIsSubmitting(false); 
        }
    };

    const updateResponse = (qId, data) => {
        setResponses(prev => ({ ...prev, [qId]: { ...prev[qId], ...data } }));
    };

    const runCode = async (question) => {
        setIsRunning(true);
        setCodeRunResult(null);
        try {
            const resp = responses[question.id];
            const res = await api.post('/grading/submit', {
                questionId: question.id,
                submissionId: `${user.id}_${assignmentId}_test`,
                code: resp?.code || '',
                language: codeLang,
                questionType: 'CODING'
            });
            setCodeRunResult(res.data);
        } catch (err) { setCodeRunResult({ compilationError: err.response?.data || 'Execution failed' }); }
        finally { setIsRunning(false); }
    };

    if (isLoading) return <div className="p-20 text-center text-slate-400"><Loader2 className="animate-spin inline mr-2" />Loading assessment...</div>;
    if (!assignment) return <div className="p-20 text-center text-red-400 font-bold">Assessment not found.</div>;
    if (questions.length === 0) return (
        <div className="w-full max-w-2xl mx-auto mt-20 p-10 bg-slate-800 border border-slate-700 rounded-3xl text-center shadow-2xl">
            <AlertTriangle size={64} className="mx-auto text-amber-500 mb-6 drop-shadow-lg" />
            <h2 className="text-2xl font-bold text-white mb-2">No Questions Found</h2>
            <p className="text-slate-400 mb-8">This assessment does not have any questions yet. The teacher needs to add questions before you can take it.</p>
            <button onClick={() => navigate('/student-dashboard')} className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95">
                Back to Dashboard
            </button>
        </div>
    );

    const q = questions[currentQ];
    const fmt = (s) => { const h = Math.floor(s/3600); const m = Math.floor((s%3600)/60); const sec = s%60; return `${h>0?h+':':''}${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`; };

    return (
        <div className="w-full max-w-6xl mx-auto py-6 px-4">
            {/* Violation Warning */}
            <AnimatePresence>
                {showViolation && (
                    <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 20 }} exit={{ opacity: 0 }}
                        className="fixed top-0 left-1/2 -translate-x-1/2 z-50 bg-red-600/95 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-lg">
                        <ShieldAlert size={24} className="animate-pulse" />
                        <div>
                            <p className="font-bold uppercase">Violation Detected!</p>
                            <p className="text-sm opacity-90">{violations} / 3 warnings used</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
                {/* Submit Confirmation Modal */}
                <AnimatePresence>
                    {showConfirmSubmit && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-slate-800 border border-slate-700 p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                                        <AlertCircle size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-white">Submit Assessment?</h2>
                                        <p className="text-sm text-slate-400">You cannot change your answers after submitting.</p>
                                    </div>
                                </div>
                                <div className="flex gap-3 justify-end">
                                    <button onClick={() => setShowConfirmSubmit(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-300 hover:bg-slate-700 transition-colors">
                                        Cancel
                                    </button>
                                    <button onClick={executeSubmit} className="px-5 py-2.5 rounded-xl font-bold bg-amber-600 hover:bg-amber-500 text-white transition-colors shadow-lg active:scale-95">
                                        Yes, Submit Now
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
                {/* Header */}
                <header className="bg-slate-900/50 p-4 md:p-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-700">
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold text-white">{assignment.title}</h1>
                        <p className="text-slate-400 text-sm">{user.name} • Question {currentQ + 1} of {questions.length}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className={`px-4 py-2 rounded-xl flex items-center gap-2 border font-mono font-bold text-xl ${timeLeft < 300 ? 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse' : 'bg-slate-900 border-slate-700 text-primary-400'}`}>
                            <Clock size={20} /> {fmt(timeLeft)}
                        </div>
                        <button onClick={() => setShowConfirmSubmit(true)} disabled={isSubmitting}
                            className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 active:scale-95 transition-all">
                            {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} Submit
                        </button>
                    </div>
                </header>

                {/* Question Navigation */}
                <div className="bg-slate-900/30 px-4 py-3 border-b border-slate-700/50 flex flex-wrap gap-2">
                    {questions.map((_, idx) => (
                        <button key={idx} onClick={() => setCurrentQ(idx)}
                            className={`w-9 h-9 rounded-lg font-bold text-sm transition-all ${
                                idx === currentQ ? 'bg-primary-600 text-white' :
                                responses[questions[idx].id] ? 'bg-green-600/20 text-green-400 border border-green-500/20' :
                                'bg-slate-800 text-slate-500 border border-slate-700'
                            }`}>{idx + 1}</button>
                    ))}
                </div>

                {/* Question Content */}
                <div className="p-6 md:p-8 min-h-[500px]">
                    <div className="flex items-center gap-3 mb-6">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                            q.type === 'MCQ' ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' :
                            q.type === 'TRUE_FALSE' ? 'text-purple-400 bg-purple-500/10 border-purple-500/20' :
                            q.type === 'SHORT_ANSWER' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' :
                            'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                        }`}>{q.type.replace('_', ' ')}</span>
                        <span className="text-xs text-slate-500 font-bold">{q.marks} marks</span>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-6 leading-relaxed">{q.questionText}</h2>

                    {/* MCQ */}
                    {q.type === 'MCQ' && (
                        <div className="space-y-3">
                            {q.options?.map((opt, idx) => (
                                <button key={idx} onClick={() => updateResponse(q.id, { selectedOptionIndex: idx, questionType: 'MCQ' })}
                                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${
                                        responses[q.id]?.selectedOptionIndex === idx
                                        ? 'bg-primary-600/20 border-primary-500 text-white'
                                        : 'bg-slate-900/50 border-slate-700 text-slate-300 hover:border-slate-600'
                                    }`}>
                                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm border ${
                                        responses[q.id]?.selectedOptionIndex === idx ? 'bg-primary-600 text-white border-primary-500' : 'bg-slate-800 text-slate-500 border-slate-700'
                                    }`}>{String.fromCharCode(65 + idx)}</span>
                                    {opt}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* True/False */}
                    {q.type === 'TRUE_FALSE' && (
                        <div className="flex gap-4">
                            {[true, false].map(val => (
                                <button key={String(val)} onClick={() => updateResponse(q.id, { selectedAnswer: val, questionType: 'TRUE_FALSE' })}
                                    className={`flex-1 p-6 rounded-2xl border font-bold text-xl transition-all ${
                                        responses[q.id]?.selectedAnswer === val
                                        ? val ? 'bg-green-600/20 border-green-500 text-green-400' : 'bg-red-600/20 border-red-500 text-red-400'
                                        : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
                                    }`}>{val ? 'TRUE' : 'FALSE'}</button>
                            ))}
                        </div>
                    )}

                    {/* Short Answer */}
                    {q.type === 'SHORT_ANSWER' && (
                        <textarea
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-6 text-white min-h-[250px] focus:outline-none focus:border-primary-500 transition-all text-lg leading-relaxed"
                            placeholder="Type your answer here..."
                            value={responses[q.id]?.textAnswer || ''}
                            onChange={(e) => updateResponse(q.id, { textAnswer: e.target.value, questionType: 'SHORT_ANSWER' })}
                        />
                    )}

                    {/* Coding */}
                    {q.type === 'CODING' && (
                        <div className="space-y-4">
                            {/* Sample I/O */}
                            {(q.sampleInput || q.sampleOutput) && (
                                <div className="grid grid-cols-2 gap-4">
                                    {q.sampleInput && (
                                        <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-4">
                                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Sample Input</p>
                                            <pre className="text-green-400 font-mono text-sm">{q.sampleInput}</pre>
                                        </div>
                                    )}
                                    {q.sampleOutput && (
                                        <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-4">
                                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Sample Output</p>
                                            <pre className="text-green-400 font-mono text-sm">{q.sampleOutput}</pre>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Language Selector */}
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-bold text-slate-400">Language:</span>
                                {['JAVA', 'PYTHON', 'CPP'].map(lang => (
                                    <button key={lang} onClick={() => setCodeLang(lang)}
                                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${codeLang === lang ? 'bg-primary-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-700'}`}>{lang}</button>
                                ))}
                            </div>

                            {/* Code Editor */}
                            <div className="border border-slate-700 rounded-xl overflow-hidden">
                                <Editor
                                    height="400px"
                                    language={LANG_MAP[codeLang]}
                                    theme="vs-dark"
                                    value={responses[q.id]?.code || q.boilerplateCode || ''}
                                    onChange={(val) => updateResponse(q.id, { code: val, language: codeLang, questionType: 'CODING' })}
                                    options={{ minimap: { enabled: false }, fontSize: 14, lineNumbers: 'on', scrollBeyondLastLine: false, automaticLayout: true }}
                                />
                            </div>

                            {/* Run Code */}
                            <div className="flex justify-between items-center">
                                <button onClick={() => runCode(q)} disabled={isRunning}
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 active:scale-95 transition-all">
                                    {isRunning ? <Loader2 className="animate-spin" size={18} /> : <Code size={18} />}
                                    Run & Test
                                </button>
                            </div>

                            {/* Results */}
                            {codeRunResult && (
                                <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-4 space-y-3">
                                    {codeRunResult.compilationError ? (
                                        <div className="text-red-400 font-mono text-sm whitespace-pre-wrap">
                                            <p className="font-bold text-red-500 mb-2 flex items-center gap-2"><AlertTriangle size={16} /> Compilation Error</p>
                                            {codeRunResult.compilationError}
                                        </div>
                                    ) : codeRunResult.codeResults ? (
                                        <>
                                            <p className="font-bold text-white text-sm mb-3">
                                                {codeRunResult.passedTestCases ?? codeRunResult.codeResults.filter(r => r.passed).length} / {codeRunResult.codeResults.length} test cases passed
                                            </p>
                                            {codeRunResult.codeResults.filter(r => !r.hidden).map((r, idx) => (
                                                <div key={idx} className={`p-3 rounded-lg border ${r.passed ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className={`text-xs font-bold ${r.passed ? 'text-green-400' : 'text-red-400'}`}>{r.passed ? '✓ PASS' : '✗ FAIL'}</span>
                                                        {r.executionTimeMs > 0 && <span className="text-xs text-slate-500">{r.executionTimeMs}ms</span>}
                                                    </div>
                                                    {!r.passed && (
                                                        <div className="text-xs font-mono mt-2 space-y-1">
                                                            <p className="text-slate-400">Input: <span className="text-white">{r.input}</span></p>
                                                            <p className="text-slate-400">Expected: <span className="text-green-400">{r.expectedOutput}</span></p>
                                                            <p className="text-slate-400">Got: <span className="text-red-400">{r.actualOutput || r.error}</span></p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </>
                                    ) : (
                                        <p className="text-slate-400 text-sm">{codeRunResult.feedback}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Navigation */}
                <footer className="p-4 md:p-6 bg-slate-900/50 border-t border-slate-700 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                        <ShieldAlert size={14} className="text-red-500" /> Anti-cheat active • {violations}/3 violations
                        {isSaving && <span className="text-primary-400 ml-2"><Save size={14} className="inline animate-spin" /> Syncing...</span>}
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white font-bold disabled:opacity-30 transition-all">
                            <ChevronLeft size={16} /> Prev
                        </button>
                        <button onClick={() => setCurrentQ(Math.min(questions.length - 1, currentQ + 1))} disabled={currentQ === questions.length - 1}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white font-bold disabled:opacity-30 transition-all">
                            Next <ChevronRight size={16} />
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default AssignmentPage;
