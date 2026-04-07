import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, UserPlus, User, GraduationCap, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const SignupPage = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'STUDENT' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await api.post('/auth/register', formData);
            navigate('/login');
        } catch (err) {
            setError(err.message || 'Signup failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg p-8 bg-slate-800 rounded-2xl shadow-2xl border border-slate-700"
        >
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
                <p className="text-slate-400">Join the GradX assessment platform</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg flex items-start gap-2">
                    <span className="font-bold">Error:</span> {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Full Name</label>
                    <div className="relative group">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary-400 transition-colors" size={20} />
                        <input 
                            type="text" 
                            required
                            className="w-full bg-slate-900 border border-slate-700 text-white pl-11 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all shadow-sm"
                            placeholder="John Doe"
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Email Address</label>
                    <div className="relative group">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary-400 transition-colors" size={20} />
                        <input 
                            type="email" 
                            required
                            className="w-full bg-slate-900 border border-slate-700 text-white pl-11 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all shadow-sm"
                            placeholder="name@example.com"
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary-400 transition-colors" size={20} />
                            <input 
                                type="password" 
                                required
                                className="w-full bg-slate-900 border border-slate-700 text-white pl-11 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all shadow-sm"
                                placeholder="••••••••"
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Account Role</label>
                        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700 h-[50px]">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, role: 'STUDENT' })}
                                className={`flex-1 flex items-center justify-center gap-2 rounded-md transition-all ${formData.role === 'STUDENT' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                <GraduationCap size={18} />
                                <span className="font-medium text-xs">Student</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, role: 'TEACHER' })}
                                className={`flex-1 flex items-center justify-center gap-2 rounded-md transition-all ${formData.role === 'TEACHER' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                <Lock size={16} />
                                <span className="font-medium text-xs">Teacher</span>
                            </button>
                        </div>
                    </div>
                </div>

                <button 
                    disabled={isLoading}
                    className="w-full bg-primary-600 hover:bg-primary-500 text-white py-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/20 text-lg mt-4"
                >
                    {isLoading ? <Loader2 className="animate-spin" /> : <UserPlus size={20} />}
                    <span>{isLoading ? 'Creating Account...' : 'Sign Up'}</span>
                </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-700 text-center text-slate-400 text-sm">
                Already have an account? 
                <Link to="/login" className="text-primary-400 hover:text-primary-300 ml-1 font-semibold underline underline-offset-4">
                    Sign in
                </Link>
            </div>
        </motion.div>
    );
};

export default SignupPage;
