import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Users, BookOpen, Clock, Sparkles, Code, FileQuestion, CheckSquare, ToggleLeft, Trash2, Loader2, ChevronDown, ChevronUp, BarChart2, PieChart as PieChartIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'];

const TeacherDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [assignments, setAssignments] = useState([]);
    const [isCreating, setIsCreating] = useState(false);
    const [newAssignment, setNewAssignment] = useState({ title: '', description: '', maxMarks: 100, deadlineDate: '', deadlineTime: '' });
    const [submissions, setSubmissions] = useState({});
    const [expandedAssignment, setExpandedAssignment] = useState(null);
    
    // Question generation state
    const [showQuestionPanel, setShowQuestionPanel] = useState(null);
    const [aiPrompt, setAiPrompt] = useState({ topic: '', type: 'MCQ', count: 5, difficulty: 'MEDIUM' });
    const [generatedQuestions, setGeneratedQuestions] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [manualQuestion, setManualQuestion] = useState(null);
    const [existingQuestions, setExistingQuestions] = useState({});

    useEffect(() => { fetchAssignments(); }, []);

    const fetchAssignments = async () => {
        try {
            const res = await api.get('/assignments');
            setAssignments(res.data);
        } catch (err) { console.error(err); }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        const deadline = new Date(`${newAssignment.deadlineDate}T${newAssignment.deadlineTime}`).getTime();
        try {
            await api.post('/assignments/create', { ...newAssignment, deadline, createdByTeacher: user.id });
            setIsCreating(false);
            setNewAssignment({ title: '', description: '', maxMarks: 100, deadlineDate: '', deadlineTime: '' });
            fetchAssignments();
            toast.success("Assessment created successfully!");
        } catch (err) { console.error(err); toast.error("Failed to create assessment"); }
    };

    const viewSubmissions = async (id) => {
        if (expandedAssignment === id) { setExpandedAssignment(null); return; }
        try {
            const res = await api.get(`/submissions/assignment/${id}`);
            setSubmissions({ ...submissions, [id]: res.data });
            setExpandedAssignment(id);
        } catch (err) { console.error(err); }
    };

    const fetchExistingQuestions = async (assignmentId) => {
        try {
            const res = await api.get(`/questions/assignment/${assignmentId}`);
            setExistingQuestions({ ...existingQuestions, [assignmentId]: res.data });
        } catch (err) { console.error(err); }
    };

    const toggleQuestionPanel = (assignmentId) => {
        if (showQuestionPanel === assignmentId) {
            setShowQuestionPanel(null);
        } else {
            setShowQuestionPanel(assignmentId);
            fetchExistingQuestions(assignmentId);
        }
    };

    const handleGenerateAI = async (assignmentId) => {
        setIsGenerating(true);
        toast.loading("Generating AI questions...", { id: 'ai' });
        try {
            const res = await api.post('/questions/generate-and-save', { ...aiPrompt, assignmentId });
            setGeneratedQuestions(res.data.questions || []);
            fetchExistingQuestions(assignmentId);
            toast.success("Questions generated successfully", { id: 'ai' });
        } catch (err) { console.error(err); toast.error("Failed to generate AI questions", { id: 'ai' }); }
        finally { setIsGenerating(false); }
    };

    const initManualQuestion = (type) => {
        const base = { type, questionText: '', marks: type === 'CODING' ? 10 : 2, orderIndex: 0 };
        if (type === 'MCQ') Object.assign(base, { options: ['', '', '', ''], correctOptionIndex: 0 });
        if (type === 'TRUE_FALSE') Object.assign(base, { correctAnswer: true });
        if (type === 'SHORT_ANSWER') Object.assign(base, { expectedAnswer: '', acceptableKeywords: [] });
        if (type === 'CODING') Object.assign(base, { language: 'ALL', difficulty: 'MEDIUM', boilerplateCode: '', sampleInput: '', sampleOutput: '', testCases: [{ id: 'tc_1', input: '', expectedOutput: '', hidden: false }] });
        setManualQuestion(base);
    };

    const saveManualQuestion = async (assignmentId) => {
        try {
            const q = { ...manualQuestion, assignmentId };
            await api.post('/questions/create', q);
            setManualQuestion(null);
            fetchExistingQuestions(assignmentId);
            toast.success("Question saved successfully");
        } catch (err) { console.error(err); toast.error("Failed to save question"); }
    };

    const deleteQuestion = async (qId, assignmentId) => {
        try {
            await api.delete(`/questions/${qId}`);
            fetchExistingQuestions(assignmentId);
            toast.success("Question deleted");
        } catch (err) { console.error(err); toast.error("Failed to delete question"); }
    };

    const questionTypeIcon = (type) => {
        switch (type) {
            case 'MCQ': return <CheckSquare size={16} />;
            case 'TRUE_FALSE': return <ToggleLeft size={16} />;
            case 'SHORT_ANSWER': return <FileQuestion size={16} />;
            case 'CODING': return <Code size={16} />;
            default: return <FileQuestion size={16} />;
        }
    };

    const questionTypeColor = (type) => {
        switch (type) {
            case 'MCQ': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
            case 'TRUE_FALSE': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
            case 'SHORT_ANSWER': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
            case 'CODING': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
            default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
        }
    };

    return (
        <div className="w-full max-w-7xl mx-auto space-y-10 p-6 md:p-10">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-700/50 pb-8">
                <div className="space-y-2">
                    <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Faculty Dashboard</h1>
                    <p className="text-slate-400 text-lg font-medium">Welcome, {user.name} • Manage assessments and analyze performance</p>
                </div>
                <button onClick={() => setIsCreating(!isCreating)} className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all shadow-xl shadow-primary-500/20 active:scale-95">
                    {isCreating ? 'Cancel' : <><PlusCircle size={22} /> New Assessment</>}
                </button>
            </header>

            {/* Analytics Section */}
            {assignments.length > 0 && (
                <div className="grid md:grid-cols-2 gap-6 bg-slate-900/50 p-6 rounded-3xl border border-slate-700/50">
                    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 h-80">
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2"><BarChart2 className="text-primary-400"/> Assessment Marks Spread</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={assignments.map(a => ({ name: a.title.substring(0, 8) + '...', marks: a.maxMarks }))}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px' }}/>
                                <Bar dataKey="marks" fill="#3b82f6" radius={[6,6,0,0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 h-80 flex flex-col items-center">
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2 self-start"><PieChartIcon className="text-emerald-400"/> Status Overview</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={[
                                        { name: 'Active', value: assignments.filter(a => a.deadline > Date.now()).length },
                                        { name: 'Completed', value: assignments.filter(a => a.deadline <= Date.now()).length || 0.1 } // Small value so chart isn't empty
                                    ]} 
                                    cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" stroke="none">
                                    {(assignments.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px' }}/>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex gap-4 text-sm font-bold text-slate-400 mt-2">
                            <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Active ({assignments.filter(a => a.deadline > Date.now()).length})</span>
                            <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Completed ({assignments.filter(a => a.deadline <= Date.now()).length})</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Assignment Creator */}
            <AnimatePresence>
                {isCreating && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                        className="bg-slate-800 border-2 border-primary-500/50 rounded-3xl p-8 md:p-10">
                        <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                            <PlusCircle className="text-primary-500" /> Create Assessment
                        </h2>
                        <form onSubmit={handleCreate} className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Title</label>
                                <input className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-primary-500 transition-all" placeholder="Assessment title..." required
                                    onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Max Marks</label>
                                <input type="number" className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-primary-500 transition-all" defaultValue={100}
                                    onChange={(e) => setNewAssignment({ ...newAssignment, maxMarks: parseInt(e.target.value) })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Deadline Date</label>
                                <input type="date" className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-primary-500 transition-all" required
                                    onChange={(e) => setNewAssignment({ ...newAssignment, deadlineDate: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Deadline Time</label>
                                <input type="time" className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-primary-500 transition-all" required
                                    onChange={(e) => setNewAssignment({ ...newAssignment, deadlineTime: e.target.value })} />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Description</label>
                                <textarea className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white h-32 focus:outline-none focus:border-primary-500 transition-all" placeholder="Describe the assessment..." required
                                    onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })} />
                            </div>
                            <div className="md:col-span-2 flex justify-end gap-4">
                                <button type="button" onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-white px-6 py-3 font-bold">Cancel</button>
                                <button className="bg-primary-600 hover:bg-primary-500 text-white px-10 py-3 rounded-xl font-bold shadow-lg active:scale-95 transition-all">Create Assessment</button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Assignment List */}
            <div className="grid gap-6">
                {assignments.map((assignment) => (
                    <div key={assignment.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden hover:border-primary-500/30 transition-all shadow-lg group">
                        <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-2">
                                <h3 className="text-2xl font-bold text-white group-hover:text-primary-400 transition-colors">{assignment.title}</h3>
                                <div className="flex flex-wrap items-center gap-4 text-slate-400 text-sm font-medium">
                                    <span className="flex items-center gap-2 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-700">
                                        <Clock size={14} className="text-primary-500" /> {new Date(assignment.deadline).toLocaleString()}
                                    </span>
                                    <span className="flex items-center gap-2 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-700">
                                        <Users size={14} className="text-green-500" /> Max: {assignment.maxMarks}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button onClick={() => toggleQuestionPanel(assignment.id)}
                                    className="flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-5 py-3 rounded-xl border border-amber-500/20 font-bold transition-all active:scale-95">
                                    <FileQuestion size={18} /> Questions
                                </button>
                                <button onClick={() => viewSubmissions(assignment.id)}
                                    className="flex items-center gap-2 bg-primary-600/10 hover:bg-primary-600 text-primary-400 hover:text-white px-5 py-3 rounded-xl border border-primary-500/20 font-bold transition-all active:scale-95">
                                    <BookOpen size={18} /> Submissions
                                </button>
                            </div>
                        </div>

                        {/* Question Management Panel */}
                        <AnimatePresence>
                            {showQuestionPanel === assignment.id && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                    <div className="p-6 md:p-8 border-t border-slate-700/50 bg-slate-900/30 space-y-6">
                                        
                                        {/* AI Question Generator */}
                                        <div className="bg-gradient-to-r from-violet-500/5 to-primary-500/5 border border-violet-500/20 rounded-2xl p-6">
                                            <h4 className="text-lg font-bold text-violet-400 mb-4 flex items-center gap-2">
                                                <Sparkles size={20} /> AI Question Generator
                                            </h4>
                                            <div className="grid md:grid-cols-5 gap-4">
                                                <div className="md:col-span-2">
                                                    <input className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-violet-500" placeholder="Topic: e.g. Java OOP, Data Structures..."
                                                        value={aiPrompt.topic} onChange={(e) => setAiPrompt({ ...aiPrompt, topic: e.target.value })} />
                                                </div>
                                                <select className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-violet-500"
                                                    value={aiPrompt.type} onChange={(e) => setAiPrompt({ ...aiPrompt, type: e.target.value })}>
                                                    <option value="MCQ">MCQ</option>
                                                    <option value="TRUE_FALSE">True / False</option>
                                                    <option value="SHORT_ANSWER">Short Answer</option>
                                                    <option value="CODING">Coding</option>
                                                </select>
                                                <select className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-violet-500"
                                                    value={aiPrompt.difficulty} onChange={(e) => setAiPrompt({ ...aiPrompt, difficulty: e.target.value })}>
                                                    <option value="EASY">Easy</option>
                                                    <option value="MEDIUM">Medium</option>
                                                    <option value="HARD">Hard</option>
                                                </select>
                                                <button onClick={() => handleGenerateAI(assignment.id)} disabled={isGenerating || !aiPrompt.topic}
                                                    className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 active:scale-95">
                                                    {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                                                    Generate
                                                </button>
                                            </div>
                                        </div>

                                        {/* Manual Add Buttons */}
                                        <div className="flex flex-wrap gap-3">
                                            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest self-center mr-2">Add Manually:</span>
                                            {['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER', 'CODING'].map(type => (
                                                <button key={type} onClick={() => initManualQuestion(type)}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-bold text-sm transition-all active:scale-95 ${questionTypeColor(type)}`}>
                                                    {questionTypeIcon(type)} {type.replace('_', ' ')}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Manual Question Form */}
                                        {manualQuestion && (
                                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                                className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
                                                <h4 className="font-bold text-white flex items-center gap-2">
                                                    {questionTypeIcon(manualQuestion.type)} Add {manualQuestion.type.replace('_', ' ')} Question
                                                </h4>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold text-slate-500 uppercase">Question Text</label>
                                                    <textarea className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white h-24 focus:outline-none focus:border-primary-500"
                                                        value={manualQuestion.questionText} onChange={(e) => setManualQuestion({ ...manualQuestion, questionText: e.target.value })} />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-slate-500 uppercase">Marks</label>
                                                        <input type="number" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-primary-500"
                                                            value={manualQuestion.marks} onChange={(e) => setManualQuestion({ ...manualQuestion, marks: parseInt(e.target.value) })} />
                                                    </div>
                                                </div>

                                                {/* MCQ Options */}
                                                {manualQuestion.type === 'MCQ' && (
                                                    <div className="space-y-3">
                                                        <label className="text-xs font-bold text-slate-500 uppercase">Options</label>
                                                        {manualQuestion.options.map((opt, idx) => (
                                                            <div key={idx} className="flex items-center gap-3">
                                                                <input type="radio" name="correct" checked={manualQuestion.correctOptionIndex === idx}
                                                                    onChange={() => setManualQuestion({ ...manualQuestion, correctOptionIndex: idx })}
                                                                    className="accent-primary-500" />
                                                                <input className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:border-primary-500"
                                                                    placeholder={`Option ${String.fromCharCode(65 + idx)}`} value={opt}
                                                                    onChange={(e) => {
                                                                        const opts = [...manualQuestion.options];
                                                                        opts[idx] = e.target.value;
                                                                        setManualQuestion({ ...manualQuestion, options: opts });
                                                                    }} />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* True/False */}
                                                {manualQuestion.type === 'TRUE_FALSE' && (
                                                    <div className="flex items-center gap-4">
                                                        <label className="text-xs font-bold text-slate-500 uppercase">Correct Answer:</label>
                                                        <button type="button" onClick={() => setManualQuestion({ ...manualQuestion, correctAnswer: true })}
                                                            className={`px-4 py-2 rounded-lg font-bold text-sm ${manualQuestion.correctAnswer ? 'bg-green-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-700'}`}>TRUE</button>
                                                        <button type="button" onClick={() => setManualQuestion({ ...manualQuestion, correctAnswer: false })}
                                                            className={`px-4 py-2 rounded-lg font-bold text-sm ${!manualQuestion.correctAnswer ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-700'}`}>FALSE</button>
                                                    </div>
                                                )}

                                                {/* Short Answer */}
                                                {manualQuestion.type === 'SHORT_ANSWER' && (
                                                    <div className="space-y-3">
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-slate-500 uppercase">Expected Answer</label>
                                                            <input className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-primary-500"
                                                                value={manualQuestion.expectedAnswer} onChange={(e) => setManualQuestion({ ...manualQuestion, expectedAnswer: e.target.value })} />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-slate-500 uppercase">Keywords (comma separated)</label>
                                                            <input className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-primary-500" placeholder="keyword1, keyword2"
                                                                onChange={(e) => setManualQuestion({ ...manualQuestion, acceptableKeywords: e.target.value.split(',').map(k => k.trim()) })} />
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Coding */}
                                                {manualQuestion.type === 'CODING' && (
                                                    <div className="space-y-3">
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="space-y-2">
                                                                <label className="text-xs font-bold text-slate-500 uppercase">Sample Input</label>
                                                                <textarea className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white h-20 font-mono text-sm focus:outline-none focus:border-primary-500"
                                                                    value={manualQuestion.sampleInput} onChange={(e) => setManualQuestion({ ...manualQuestion, sampleInput: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-xs font-bold text-slate-500 uppercase">Sample Output</label>
                                                                <textarea className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white h-20 font-mono text-sm focus:outline-none focus:border-primary-500"
                                                                    value={manualQuestion.sampleOutput} onChange={(e) => setManualQuestion({ ...manualQuestion, sampleOutput: e.target.value })} />
                                                            </div>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-slate-500 uppercase">Test Cases</label>
                                                            {manualQuestion.testCases.map((tc, idx) => (
                                                                <div key={idx} className="grid grid-cols-3 gap-3">
                                                                    <input className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm font-mono focus:outline-none focus:border-primary-500" placeholder="Input"
                                                                        value={tc.input} onChange={(e) => {
                                                                            const tcs = [...manualQuestion.testCases];
                                                                            tcs[idx] = { ...tc, input: e.target.value };
                                                                            setManualQuestion({ ...manualQuestion, testCases: tcs });
                                                                        }} />
                                                                    <input className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm font-mono focus:outline-none focus:border-primary-500" placeholder="Expected Output"
                                                                        value={tc.expectedOutput} onChange={(e) => {
                                                                            const tcs = [...manualQuestion.testCases];
                                                                            tcs[idx] = { ...tc, expectedOutput: e.target.value };
                                                                            setManualQuestion({ ...manualQuestion, testCases: tcs });
                                                                        }} />
                                                                    <label className="flex items-center gap-2 text-sm text-slate-400">
                                                                        <input type="checkbox" checked={tc.hidden} onChange={(e) => {
                                                                            const tcs = [...manualQuestion.testCases];
                                                                            tcs[idx] = { ...tc, hidden: e.target.checked };
                                                                            setManualQuestion({ ...manualQuestion, testCases: tcs });
                                                                        }} className="accent-primary-500" /> Hidden
                                                                    </label>
                                                                </div>
                                                            ))}
                                                            <button type="button" onClick={() => setManualQuestion({ ...manualQuestion, testCases: [...manualQuestion.testCases, { id: `tc_${manualQuestion.testCases.length + 1}`, input: '', expectedOutput: '', hidden: false }] })}
                                                                className="text-primary-400 text-sm font-bold hover:text-primary-300">+ Add Test Case</button>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
                                                    <button onClick={() => setManualQuestion(null)} className="text-slate-400 hover:text-white px-4 py-2 font-bold">Cancel</button>
                                                    <button onClick={() => saveManualQuestion(assignment.id)} className="bg-primary-600 hover:bg-primary-500 text-white px-6 py-2 rounded-lg font-bold active:scale-95 transition-all">Save Question</button>
                                                </div>
                                            </motion.div>
                                        )}

                                        {/* Existing Questions */}
                                        {existingQuestions[assignment.id] && (
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                                                    Questions ({existingQuestions[assignment.id].length})
                                                </h4>
                                                {existingQuestions[assignment.id].length === 0 ? (
                                                    <p className="text-slate-600 text-center py-8 border border-dashed border-slate-700 rounded-2xl">No questions added yet. Use AI Generator or add manually.</p>
                                                ) : (
                                                    existingQuestions[assignment.id].map((q, idx) => (
                                                        <div key={q.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-start justify-between gap-4">
                                                            <div className="flex items-start gap-3">
                                                                <span className="text-slate-600 font-mono text-sm mt-1">{idx + 1}.</span>
                                                                <div>
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <span className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded border ${questionTypeColor(q.type)}`}>
                                                                            {questionTypeIcon(q.type)} {q.type.replace('_', ' ')}
                                                                        </span>
                                                                        <span className="text-xs text-slate-500 font-bold">{q.marks} marks</span>
                                                                    </div>
                                                                    <p className="text-white text-sm">{q.questionText}</p>
                                                                </div>
                                                            </div>
                                                            <button onClick={() => deleteQuestion(q.id, assignment.id)} className="text-red-400/50 hover:text-red-400 transition-colors shrink-0">
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Submissions Panel */}
                        <AnimatePresence>
                            {expandedAssignment === assignment.id && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-slate-900/40">
                                    <div className="p-6 md:p-8 border-t border-slate-700/50 space-y-4">
                                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest text-center">Submissions</h4>
                                        {submissions[assignment.id]?.length === 0 ? (
                                            <p className="text-slate-600 text-center py-8 border border-dashed border-slate-700 rounded-2xl">No submissions yet.</p>
                                        ) : (
                                            <div className="grid gap-3">
                                                {submissions[assignment.id]?.map((sub) => (
                                                    <div key={sub.id} className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex items-center justify-between">
                                                        <div>
                                                            <p className="font-bold text-white">{sub.studentName}</p>
                                                            <p className={`text-xs font-bold px-2 py-0.5 rounded-full w-fit mt-1 ${sub.status === 'EVALUATED' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>{sub.status}</p>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            {sub.status === 'EVALUATED' && <p className="text-lg font-bold text-green-400">{sub.marks} / {assignment.maxMarks}</p>}
                                                            <button onClick={() => navigate(`/evaluate/${sub.id}`)}
                                                                className="bg-primary-600/10 hover:bg-primary-600 text-primary-400 hover:text-white px-4 py-2 rounded-lg border border-primary-500/30 font-bold transition-all active:scale-95 text-sm">
                                                                {sub.status === 'EVALUATED' ? 'Review' : 'Evaluate'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TeacherDashboard;
