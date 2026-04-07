import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { BookOpen, LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    if (!user) return null;

    return (
        <nav className="bg-slate-800 border-b border-slate-700 p-4 shadow-xl">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="flex items-center gap-2 text-xl font-bold text-primary-400">
                    <BookOpen size={28} />
                    <span>GradX Assessment</span>
                </Link>
                
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-2 text-slate-300">
                        <User size={18} />
                        <span className="font-medium">{user.name} ({user.role})</span>
                    </div>
                    
                    <button 
                        onClick={logout}
                        className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg border border-red-500/30 transition-all font-medium"
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
