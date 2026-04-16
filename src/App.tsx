import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  Link, 
  useNavigate 
} from 'react-router-dom';
import { 
  LayoutDashboard, 
  Trophy, 
  User, 
  Settings, 
  LogOut, 
  CheckCircle, 
  XCircle, 
  Plus, 
  FileText, 
  Award,
  BarChart3,
  Users,
  ShieldCheck,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Download,
  Filter,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { ThemeProvider, useTheme } from './lib/ThemeContext';
import { 
  uploadAchievement, 
  subscribeToStudentAchievements, 
  subscribeToPendingAchievements, 
  verifyAchievement, 
  subscribeToLeaderboard,
  Achievement
} from './lib/db';
import { getCourseRecommendations } from './lib/gemini';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// --- Components ---

const Navbar = () => {
  const { profile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20">
                <Award className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">CampusCred</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            <div className="flex items-center space-x-8 mr-4 border-r border-gray-100 dark:border-gray-800 pr-8">
              {profile?.role === 'student' && (
                <>
                  <Link to="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors">Dashboard</Link>
                  <Link to="/leaderboard" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors">Leaderboard</Link>
                  <Link to="/profile" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors">Profile</Link>
                </>
              )}
              {profile?.role === 'admin' && (
                <>
                  <Link to="/admin" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors">Verify</Link>
                  <Link to="/stats" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors">Stats</Link>
                </>
              )}
              {profile?.role === 'super-admin' && (
                <>
                  <Link to="/super-admin" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors">System</Link>
                  <Link to="/analytics" className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors">Analytics</Link>
                </>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <button 
                onClick={toggleTheme}
                className="flex items-center space-x-2 p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                <span className="text-xs font-bold uppercase tracking-wider md:hidden lg:inline">{theme}</span>
              </button>
              
              <button 
                onClick={logout}
                className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 font-medium transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-500 hover:text-gray-900">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 overflow-hidden transition-colors"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              {profile?.role === 'student' && (
                <>
                  <Link to="/dashboard" className="block px-3 py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Dashboard</Link>
                  <Link to="/leaderboard" className="block px-3 py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Leaderboard</Link>
                  <Link to="/profile" className="block px-3 py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Profile</Link>
                </>
              )}
              {profile?.role === 'admin' && (
                <>
                  <Link to="/admin" className="block px-3 py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Verify</Link>
                  <Link to="/stats" className="block px-3 py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Stats</Link>
                </>
              )}
              
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between px-3">
                <span className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Theme</span>
                <button 
                  onClick={toggleTheme}
                  className="p-2 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-xl transition-all"
                >
                  {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>
              </div>

              <button 
                onClick={logout}
                className="w-full text-left px-3 py-4 text-red-600 dark:text-red-400 font-bold flex items-center space-x-2"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const LandingPage = () => {
  const { login, profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (profile) {
      if (profile.role === 'student') navigate('/dashboard');
      else if (profile.role === 'admin') navigate('/admin');
      else if (profile.role === 'super-admin') navigate('/super-admin');
    }
  }, [profile, navigate]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col items-center justify-center px-4 relative overflow-hidden transition-colors">
      {/* Theme Toggle for Landing Page */}
      <div className="absolute top-8 right-8 z-20">
        <button 
          onClick={toggleTheme}
          className="flex items-center space-x-3 px-4 py-3 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition-all"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
          <span className="font-bold uppercase tracking-widest text-sm">{theme} Mode</span>
        </button>
      </div>

      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-50 dark:bg-indigo-900/10 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-50 dark:bg-blue-900/10 rounded-full blur-3xl opacity-50" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl"
      >
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-semibold mb-8">
          <Sparkles className="w-4 h-4" />
          <span>Empowering Student Excellence</span>
        </div>
        
        <h1 className="text-6xl md:text-7xl font-extrabold text-gray-900 dark:text-white mb-6 tracking-tight">
          Your Achievements, <br />
          <span className="text-indigo-600 dark:text-indigo-400">Verified & Ranked.</span>
        </h1>
        
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-12 leading-relaxed">
          CampusCred is the centralized platform for college students to track achievements, 
          earn points, and build a verified digital portfolio that stands out.
        </p>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4 w-full max-w-3xl mx-auto">
          <button 
            onClick={() => login('student')}
            className="w-full md:flex-1 flex items-center justify-center space-x-3 px-8 py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 dark:shadow-indigo-900/20 hover:bg-indigo-700 transition-all transform hover:-translate-y-1 group"
          >
            <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <div className="text-left">
              <div className="text-sm opacity-80 font-medium leading-none mb-1">I am a</div>
              <div className="text-lg">Student</div>
            </div>
          </button>

          <button 
            onClick={() => login('admin')}
            className="w-full md:flex-1 flex items-center justify-center space-x-3 px-8 py-5 bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 border-2 border-indigo-50 dark:border-gray-800 rounded-2xl font-bold shadow-sm hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-700 transition-all transform hover:-translate-y-1 group"
          >
            <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <div className="text-left">
              <div className="text-sm text-indigo-400 dark:text-indigo-500 font-medium leading-none mb-1">I am an</div>
              <div className="text-lg text-indigo-900 dark:text-indigo-100">Admin</div>
            </div>
          </button>

          <button 
            onClick={() => login('super-admin')}
            className="w-full md:flex-1 flex items-center justify-center space-x-3 px-8 py-5 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-700 rounded-2xl font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-all transform hover:-translate-y-1 group"
          >
            <Settings className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <div className="text-left">
              <div className="text-sm text-gray-400 dark:text-gray-500 font-medium leading-none mb-1">I am a</div>
              <div className="text-lg text-gray-900 dark:text-gray-100">Super Admin</div>
            </div>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const StudentDashboard = () => {
  const { profile } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    eventName: '',
    organizer: '',
    category: 'Academic',
    level: 'College' as any,
    position: 'Participant' as any,
    certificateUrl: ''
  });

  useEffect(() => {
    if (profile) {
      const unsub = subscribeToStudentAchievements(profile.uid, setAchievements);
      return () => unsub();
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    await uploadAchievement({
      ...formData,
      studentUid: profile.uid,
      studentName: profile.displayName,
    });
    
    setIsModalOpen(false);
    setFormData({
      eventName: '',
      organizer: '',
      category: 'Academic',
      level: 'College',
      position: 'Participant',
      certificateUrl: ''
    });
  };

  const fetchAIRecommendations = async () => {
    if (!profile) return;
    setLoadingAI(true);
    const skills = profile.skills || [];
    const achievementNames = achievements.map(a => a.eventName);
    const recs = await getCourseRecommendations(skills, achievementNames);
    setRecommendations(recs);
    setLoadingAI(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">Welcome back, {profile?.displayName}!</h1>
          <p className="text-gray-500 dark:text-gray-400">Track your progress and climb the leaderboard.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 hover:bg-indigo-700 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Upload Achievement</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stats & AI */}
        <div className="space-y-8">
          <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 dark:shadow-indigo-900/20 relative overflow-hidden">
            <div className="relative z-10">
              <span className="text-indigo-100 text-sm font-medium uppercase tracking-wider">Total Score</span>
              <div className="text-5xl font-black mt-2">{profile?.totalScore || 0}</div>
              <p className="mt-4 text-indigo-100 text-sm">You are in the top 15% of your department!</p>
            </div>
            <Award className="absolute -bottom-4 -right-4 w-32 h-32 text-indigo-500 opacity-30 rotate-12" />
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>AI Recommendations</span>
              </h3>
              <button 
                onClick={fetchAIRecommendations}
                disabled={loadingAI}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 disabled:opacity-50"
              >
                {loadingAI ? 'Analyzing...' : 'Refresh'}
              </button>
            </div>
            
            {recommendations.length > 0 ? (
              <div className="space-y-4">
                {recommendations.map((rec, i) => (
                  <div key={i} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <div className="font-bold text-gray-900 dark:text-white text-sm">{rec.title}</div>
                    <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mb-2">{rec.platform}</div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{rec.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 px-4">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Click refresh to get personalized course suggestions based on your profile.</p>
              </div>
            )}
          </div>
        </div>

        {/* Achievements List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Submissions</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <Filter className="w-4 h-4" />
              <span>All Categories</span>
            </div>
          </div>

          {achievements.length > 0 ? (
            <div className="space-y-4">
              {achievements.map((item) => (
                <motion.div 
                  layout
                  key={item.id}
                  className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center justify-between group hover:border-indigo-200 dark:hover:border-indigo-700 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      item.status === 'approved' ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' : 
                      item.status === 'rejected' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                    }`}>
                      {item.status === 'approved' ? <CheckCircle className="w-6 h-6" /> : 
                       item.status === 'rejected' ? <XCircle className="w-6 h-6" /> : <Trophy className="w-6 h-6" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">{item.eventName}</h4>
                      <div className="flex items-center space-x-3 mt-1">
                        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">{item.organizer}</span>
                        <span className="w-1 h-1 bg-gray-300 dark:bg-gray-700 rounded-full" />
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{item.level}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-bold capitalize ${
                      item.status === 'approved' ? 'text-green-600 dark:text-green-400' : 
                      item.status === 'rejected' ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                    }`}>
                      {item.status}
                    </div>
                    {item.status === 'approved' && (
                      <div className="text-xs font-black text-gray-900 dark:text-white mt-1">+{item.points} PTS</div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800 py-20 text-center">
              <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4">
                <FileText className="text-gray-300 dark:text-gray-600 w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">No achievements yet</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mt-2">Start by uploading your first certificate to earn points and climb the ranks.</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Upload Achievement</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Event Name</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-gray-900 dark:text-white"
                      placeholder="e.g. Hackathon 2024"
                      value={formData.eventName}
                      onChange={e => setFormData({...formData, eventName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Organizer</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-gray-900 dark:text-white"
                      placeholder="e.g. Google Cloud"
                      value={formData.organizer}
                      onChange={e => setFormData({...formData, organizer: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Level</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-gray-900 dark:text-white"
                      value={formData.level}
                      onChange={e => setFormData({...formData, level: e.target.value as any})}
                    >
                      <option>College</option>
                      <option>State</option>
                      <option>National</option>
                      <option>International</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Position</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-gray-900 dark:text-white"
                      value={formData.position}
                      onChange={e => setFormData({...formData, position: e.target.value as any})}
                    >
                      <option>Winner</option>
                      <option>Runner-up</option>
                      <option>Participant</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Certificate URL</label>
                  <input 
                    required
                    type="url" 
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-gray-900 dark:text-white"
                    placeholder="Link to your certificate (Drive/Cloud)"
                    value={formData.certificateUrl}
                    onChange={e => setFormData({...formData, certificateUrl: e.target.value})}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20 hover:bg-indigo-700 transition-all"
                >
                  Submit for Verification
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Leaderboard = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const unsub = subscribeToLeaderboard(setUsers);
    return () => unsub();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Campus Leaderboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">The best of the best. Where do you stand?</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden transition-colors">
        <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <div className="flex space-x-4">
            {['All', 'CS', 'IT', 'ECE'].map(dept => (
              <button 
                key={dept}
                onClick={() => setFilter(dept)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                  filter === dept ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-indigo-900/20' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
          <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Updated Live</div>
        </div>

        <div className="divide-y divide-gray-50 dark:divide-gray-800">
          {users.map((user, index) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              key={user.uid} 
              className="p-6 flex items-center justify-between group hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-colors"
            >
              <div className="flex items-center space-x-6">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-lg ${
                  index === 0 ? 'bg-amber-100 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 
                  index === 1 ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400' : 
                  index === 2 ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400' : 'text-gray-400 dark:text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center text-gray-400 dark:text-gray-500 font-bold">
                    {user.displayName.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">{user.displayName}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 font-medium">{user.department || 'General'} • {user.rollNo || 'N/A'}</div>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{user.totalScore || 0}</div>
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Points</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [pending, setPending] = useState<Achievement[]>([]);
  const [selected, setSelected] = useState<Achievement | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    rejected: 0,
    deptPerformance: [
      { name: 'CS', score: 450 },
      { name: 'IT', score: 380 },
      { name: 'ECE', score: 310 },
    ]
  });

  useEffect(() => {
    const unsub = subscribeToPendingAchievements(setPending);
    // In a real app, we'd calculate stats from DB
    return () => unsub();
  }, []);

  const handleVerify = async (status: 'approved' | 'rejected') => {
    if (!selected?.id) return;
    await verifyAchievement(selected.id, status);
    setSelected(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">Admin Control Center</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage verifications and monitor department performance.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-4 py-2 rounded-xl text-sm font-bold border border-amber-100 dark:border-amber-900/30">
            {pending.length} Pending
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-4 py-2 rounded-xl text-sm font-bold border border-indigo-100 dark:border-indigo-900/30">
            Verifier Mode: Academic
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
          <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Dept Rank</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">#1 Computer Science</div>
        </div>
        {stats.deptPerformance.map((dept, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
            <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">{dept.name} Avg Score</div>
            <div className="text-2xl font-black text-gray-900 dark:text-white">{dept.score}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          {pending.map(item => (
            <div 
              key={item.id}
              onClick={() => setSelected(item)}
              className={`p-6 rounded-3xl border cursor-pointer transition-all ${
                selected?.id === item.id 
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100 dark:shadow-indigo-900/20' 
                  : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white hover:border-indigo-200 dark:hover:border-indigo-700'
              }`}
            >
              <div className="font-bold truncate">{item.eventName}</div>
              <div className={`text-xs mt-1 ${selected?.id === item.id ? 'text-indigo-100' : 'text-gray-400 dark:text-gray-500'}`}>
                By {item.studentName}
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                  selected?.id === item.id ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                }`}>
                  {item.level}
                </span>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </div>
            </div>
          ))}
          {pending.length === 0 && (
            <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
              <CheckCircle className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 font-medium">All caught up!</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={selected.id}
              className="bg-white dark:bg-gray-900 rounded-[40px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden sticky top-24 transition-colors"
            >
              <div className="p-10">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 dark:text-white">{selected.eventName}</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Organized by {selected.organizer}</p>
                  </div>
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-2xl font-bold text-sm">
                    {selected.level} Level
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 mb-10">
                  <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-3xl">
                    <div className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Student</div>
                    <div className="font-bold text-gray-900 dark:text-white">{selected.studentName}</div>
                  </div>
                  <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-3xl">
                    <div className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Position</div>
                    <div className="font-bold text-gray-900 dark:text-white">{selected.position}</div>
                  </div>
                </div>

                <div className="mb-10">
                  <div className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">Certificate Proof</div>
                  <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-3xl flex items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-700 group overflow-hidden relative">
                    <a 
                      href={selected.certificateUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="absolute inset-0 flex items-center justify-center bg-gray-900/0 group-hover:bg-gray-900/40 transition-all z-10"
                    >
                      <span className="text-white font-bold opacity-0 group-hover:opacity-100 transition-all flex items-center space-x-2">
                        <Download className="w-5 h-5" />
                        <span>View Certificate</span>
                      </span>
                    </a>
                    <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600" />
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button 
                    onClick={() => handleVerify('approved')}
                    className="flex-1 bg-green-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-100 dark:shadow-green-900/20 hover:bg-green-700 transition-all flex items-center justify-center space-x-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Approve & Award Points</span>
                  </button>
                  <button 
                    onClick={() => handleVerify('rejected')}
                    className="flex-1 bg-white dark:bg-gray-800 text-red-600 dark:text-red-400 border-2 border-red-50 dark:border-red-900/20 py-4 rounded-2xl font-bold hover:bg-red-50 dark:hover:bg-red-900/10 transition-all flex items-center justify-center space-x-2"
                  >
                    <XCircle className="w-5 h-5" />
                    <span>Reject Submission</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-10 bg-gray-50/50 dark:bg-gray-900/20 rounded-[40px] border-2 border-dashed border-gray-100 dark:border-gray-800 transition-colors">
              <div className="w-20 h-20 bg-white dark:bg-gray-900 rounded-3xl shadow-sm flex items-center justify-center mb-6">
                <Award className="text-gray-200 dark:text-gray-700 w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Select a submission</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mt-2">Choose an achievement from the left to review its details and verify.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { profile, updateProfile } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    displayName: '',
    department: '',
    rollNo: '',
    skills: '',
    github: '',
    linkedin: ''
  });
  const portfolioRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (profile) {
      const unsub = subscribeToStudentAchievements(profile.uid, setAchievements);
      setEditData({
        displayName: profile.displayName || '',
        department: profile.department || '',
        rollNo: profile.rollNo || '',
        skills: (profile.skills || []).join(', '),
        github: profile.github || '',
        linkedin: profile.linkedin || ''
      });
      return () => unsub();
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    await updateProfile({
      ...editData,
      skills: editData.skills.split(',').map(s => s.trim()).filter(s => s !== '')
    });
    setIsEditing(false);
  };

  const downloadPortfolio = async () => {
    if (!portfolioRef.current) return;
    const canvas = await html2canvas(portfolioRef.current);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${profile?.displayName}_Portfolio.pdf`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">Your Portfolio</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your profile and download your verified resume.</p>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-gray-800 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 dark:hover:bg-gray-800 transition-all"
          >
            <Settings className="w-5 h-5" />
            <span>Edit Profile</span>
          </button>
          <button 
            onClick={downloadPortfolio}
            className="flex items-center space-x-2 bg-gray-900 dark:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-indigo-700 transition-all shadow-lg shadow-gray-200 dark:shadow-indigo-900/20"
          >
            <Download className="w-5 h-5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <div ref={portfolioRef} className="bg-white dark:bg-gray-900 p-12 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 pb-12 border-b border-gray-100 dark:border-gray-800 gap-8">
          <div className="flex items-center space-x-8">
            <div className="w-24 h-24 bg-indigo-600 rounded-[32px] flex items-center justify-center text-white text-4xl font-black shadow-xl shadow-indigo-100 dark:shadow-indigo-900/20">
              {profile?.displayName.charAt(0)}
            </div>
            <div>
              <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">{profile?.displayName}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mt-1">{profile?.department || 'Set Department'} • Roll No: {profile?.rollNo || 'Set Roll No'}</p>
              <div className="flex space-x-4 mt-4">
                <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider">Verified Rank</span>
                <span className="px-3 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full text-xs font-bold uppercase tracking-wider">{profile?.totalScore || 0} Points</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-indigo-600 dark:text-indigo-400 font-black text-2xl tracking-tighter">CampusCred</div>
            <div className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest mt-1">Verified Portfolio</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-1 space-y-10">
            <div>
              <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-6">Skills & Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {(profile?.skills && profile.skills.length > 0 ? profile.skills : ['Add skills in edit profile']).map(skill => (
                  <span key={skill} className="px-4 py-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold border border-gray-100 dark:border-gray-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-6">Contact & Links</h3>
              <div className="space-y-3 text-sm font-medium text-gray-600 dark:text-gray-400">
                <div className="flex items-center space-x-3">
                  <FileText className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                  <span>{profile?.email}</span>
                </div>
                {profile?.linkedin && (
                  <div className="flex items-center space-x-3">
                    <Users className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                    <span>{profile.linkedin}</span>
                  </div>
                )}
                {profile?.github && (
                  <div className="flex items-center space-x-3">
                    <Award className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                    <span>{profile.github}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="md:col-span-2 space-y-10">
            <div>
              <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-6">Verified Achievements</h3>
              <div className="space-y-6">
                {achievements.filter(a => a.status === 'approved').map(item => (
                  <div key={item.id} className="relative pl-8 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:bg-indigo-600 dark:before:bg-indigo-400 before:rounded-full after:absolute after:left-[3px] after:top-6 after:bottom-[-20px] after:w-[2px] after:bg-gray-100 dark:after:bg-gray-800 last:after:hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-lg">{item.eventName}</h4>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{item.organizer} • {item.level} Level</p>
                      </div>
                      <div className="text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-lg uppercase">
                        {item.position}
                      </div>
                    </div>
                  </div>
                ))}
                {achievements.filter(a => a.status === 'approved').length === 0 && (
                  <p className="text-gray-400 dark:text-gray-500 italic">No verified achievements yet. Upload certificates in the dashboard.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Your Profile</h2>
                <button onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSaveProfile} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Full Name</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      value={editData.displayName}
                      onChange={e => setEditData({...editData, displayName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      value={editData.department}
                      onChange={e => setEditData({...editData, department: e.target.value})}
                    >
                      <option value="">Select Department</option>
                      <option value="CS">Computer Science</option>
                      <option value="IT">Information Technology</option>
                      <option value="ECE">Electronics & Communication</option>
                      <option value="ME">Mechanical Engineering</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Roll Number</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      value={editData.rollNo}
                      onChange={e => setEditData({...editData, rollNo: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Skills (Comma separated)</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      placeholder="React, Python, Figma"
                      value={editData.skills}
                      onChange={e => setEditData({...editData, skills: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">GitHub URL</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      value={editData.github}
                      onChange={e => setEditData({...editData, github: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">LinkedIn URL</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      value={editData.linkedin}
                      onChange={e => setEditData({...editData, linkedin: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20 hover:bg-indigo-700 transition-all"
                >
                  Save Profile Changes
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SuperAdminDashboard = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [config, setConfig] = useState({
    scoringRules: {
      College: 10,
      State: 20,
      National: 40,
      International: 60
    },
    categories: ['Academic', 'Technical', 'Sports', 'Cultural']
  });

  useEffect(() => {
    // Mock fetching users
    const mockUsers = [
      { uid: '1', displayName: 'Admin User', email: 'admin@campus.edu', role: 'admin', department: 'Academic' },
      { uid: '2', displayName: 'John Doe', email: 'john@campus.edu', role: 'student', department: 'CS' },
      { uid: '3', displayName: 'Jane Smith', email: 'jane@campus.edu', role: 'student', department: 'IT' },
    ];
    setUsers(mockUsers);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">System Administration</h1>
        <p className="text-gray-500 dark:text-gray-400">Manage global configurations and user access control.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* System Config */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center space-x-2">
              <Settings className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Scoring Rules</span>
            </h3>
            <div className="space-y-4">
              {Object.entries(config.scoringRules).map(([level, points]) => (
                <div key={level} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{level}</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{points} PTS</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-3 bg-gray-900 dark:bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-gray-800 dark:hover:bg-indigo-700 transition-all">
              Update Rules
            </button>
          </div>

          <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center space-x-2">
              <Filter className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Categories</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {config.categories.map(cat => (
                <span key={cat} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-bold">
                  {cat}
                </span>
              ))}
            </div>
            <button className="w-full mt-6 py-3 border-2 border-dashed border-gray-200 dark:border-gray-800 text-gray-400 dark:text-gray-500 rounded-xl font-bold text-sm hover:border-indigo-200 dark:hover:border-indigo-700 hover:text-indigo-400 dark:hover:text-indigo-300 transition-all">
              + Add Category
            </button>
          </div>
        </div>

        {/* User Management */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-900 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors">
            <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">User Management</h3>
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{users.length} Total Users</span>
              </div>
            </div>
            <div className="divide-y divide-gray-50 dark:divide-gray-800">
              {users.map(user => (
                <div key={user.uid} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center text-gray-400 dark:text-gray-500 font-bold">
                      {user.displayName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white">{user.displayName}</div>
                      <div className="text-xs text-gray-400 dark:text-gray-500">{user.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      user.role === 'admin' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    }`}>
                      {user.role}
                    </span>
                    <button className="p-2 text-gray-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AnalyticsDashboard = () => {
  const data = [
    { name: 'Jan', points: 400 },
    { name: 'Feb', points: 300 },
    { name: 'Mar', points: 600 },
    { name: 'Apr', points: 800 },
    { name: 'May', points: 500 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">System Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400">Global performance metrics and growth trends.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-indigo-600 p-8 rounded-[32px] text-white shadow-xl shadow-indigo-100 dark:shadow-indigo-900/20">
          <div className="text-indigo-100 text-xs font-bold uppercase tracking-widest mb-2">Total Points Awarded</div>
          <div className="text-4xl font-black">24,500</div>
          <div className="mt-4 flex items-center text-indigo-200 text-xs">
            <Sparkles className="w-3 h-3 mr-1" />
            <span>+12% from last month</span>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
          <div className="text-gray-400 dark:text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Active Students</div>
          <div className="text-4xl font-black text-gray-900 dark:text-white">1,240</div>
          <div className="mt-4 flex items-center text-green-500 dark:text-green-400 text-xs font-bold">
            <span>85% Engagement Rate</span>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
          <div className="text-gray-400 dark:text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Verifications Done</div>
          <div className="text-4xl font-black text-gray-900 dark:text-white">3,820</div>
          <div className="mt-4 flex items-center text-indigo-600 dark:text-indigo-400 text-xs font-bold">
            <span>98.2% Accuracy</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 p-10 rounded-[40px] border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-8">Points Growth Trend</h3>
        <div className="h-80 w-full bg-gray-50 dark:bg-gray-800 rounded-3xl flex items-center justify-center text-gray-400 dark:text-gray-500 border-2 border-dashed border-gray-100 dark:border-gray-700">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-medium">Interactive Chart Visualization</p>
            <p className="text-xs mt-1">Showing points distribution over time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

const AppContent = () => {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950 transition-colors">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-16 h-16 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-100 flex items-center justify-center"
        >
          <Award className="text-white w-8 h-8" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/30 dark:bg-gray-950 transition-colors">
      {profile && <Navbar />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        {/* Student Routes */}
        <Route path="/dashboard" element={profile?.role === 'student' ? <StudentDashboard /> : <Navigate to="/" />} />
        <Route path="/leaderboard" element={profile?.role === 'student' ? <Leaderboard /> : <Navigate to="/" />} />
        <Route path="/profile" element={profile?.role === 'student' ? <ProfilePage /> : <Navigate to="/" />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={profile?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
        
        {/* Super Admin Routes */}
        <Route path="/super-admin" element={profile?.role === 'super-admin' ? <SuperAdminDashboard /> : <Navigate to="/" />} />
        <Route path="/analytics" element={profile?.role === 'super-admin' ? <AnalyticsDashboard /> : <Navigate to="/" />} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
