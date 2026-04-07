import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, ChevronRight, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const StudentDashboard = () => {
    const [assignments, setAssignments] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [aRes, sRes] = await Promise.all([
                    api.get('/assignments'),
                    api.get(`/submissions/student/${user.id}`)
                ]);
                setAssignments(aRes.data);
                setSubmissions(sRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [user.id]);

    const getSubmissionStatus = (assignmentId) => {
        return submissions.find(s => s.assignmentId === assignmentId);
    };

    if (isLoading) return <div className="text-secondary-400 font-medium">Loading Dashboard...</div>;

    return (
        <div className="w-full max-w-6xl mx-auto space-y-8">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold text-white tracking-tight">Student Workspace</h1>
                    <p className="text-slate-400 mt-2 text-lg">Manage your ongoing assessments and view results.</p>
                </div>
            </header>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {assignments.map((assignment, idx) => {
                    const submission = getSubmissionStatus(assignment.id);
                    const isOverdue = assignment.deadline < Date.now();
                    
                    return (
                        <motion.div 
                            key={assignment.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-slate-800 border border-slate-700 rounded-2xl p-6 hover:shadow-2xl hover:border-primary-500/50 transition-all flex flex-col group relative overflow-hidden"
                        >
                            {/* Status Badge */}
                            <div className="flex justify-between items-start mb-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                    submission?.status === 'EVALUATED' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                                    submission?.status === 'SUBMITTED' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                    isOverdue ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                    'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                                }`}>
                                    {submission?.status || (isOverdue ? 'OVERDUE' : 'PENDING')}
                                </span>
                                <span className="text-slate-500 font-bold text-sm tracking-tight">{assignment.maxMarks} Marks</span>
                            </div>

                            <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary-400 transition-colors leading-tight">
                                {assignment.title}
                            </h3>
                            <p className="text-slate-400 text-sm mb-6 line-clamp-2 leading-relaxed h-[40px]">
                                {assignment.description}
                            </p>

                            <div className="mt-auto pt-6 border-t border-slate-700/50 flex items-center justify-between">
                                <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                                    <Clock size={16} className="text-primary-500" />
                                    <span>{new Date(assignment.deadline).toLocaleDateString()}</span>
                                </div>

                                {submission?.status === 'EVALUATED' ? (
                                    <Link 
                                        to={`/results/${submission.id}`}
                                        className="flex items-center gap-1 text-green-400 font-bold hover:text-green-300 transition-colors"
                                    >
                                        View Grade <ChevronRight size={18} />
                                    </Link>
                                ) : !submission ? (
                                    <Link 
                                        to={`/assignment/${assignment.id}`}
                                        className="bg-primary-600 hover:bg-primary-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-primary-500/20 flex items-center gap-2"
                                    >
                                        Start Test <ChevronRight size={16} />
                                    </Link>
                                ) : (
                                  <span className="text-slate-500 font-bold italic text-sm">Action disabled</span>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {assignments.length === 0 && (
                <div className="bg-slate-800/50 border border-dashed border-slate-700 rounded-3xl p-16 text-center">
                    <BookOpen size={64} className="mx-auto text-slate-700 mb-6 drop-shadow-lg" />
                    <p className="text-slate-500 text-xl font-medium">No active assignments discovered yet.</p>
                    <p className="text-slate-600 mt-2">Assignments posted by your teachers will appear here.</p>
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
