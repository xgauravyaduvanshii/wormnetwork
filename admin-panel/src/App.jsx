import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import UserManagement from './UserManagement';

function Landing() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
      <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
        Accelerate Your Network
      </h2>
      <p className="text-lg text-slate-400 max-w-2xl">
        Bypass local network throttling with our God-Level multi-threaded tunneling service.
        Enterprise-grade EC2 edge nodes at your command.
      </p>
      <div className="h-64 mt-12 w-full max-w-4xl bg-slate-800/50 border border-slate-700 rounded-2xl flex items-center justify-center shadow-inner relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
        <p className="text-slate-500 animate-pulse font-mono tracking-widest text-sm uppercase">Waiting for User Client Connection...</p>
      </div>
    </main>
  );
}

function ConsoleLayout() {
  return (
    <div className="w-full divide-y divide-slate-800">
      <AdminDashboard />
      <UserManagement />
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-900 text-white flex flex-col font-sans selection:bg-indigo-500/30">
        <header className="px-8 py-5 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-50 flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-indigo-500/30 flex items-center justify-center">
              <span className="font-bold text-white leading-none">T</span>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
              Tunnels
            </h1>
          </Link>
          <nav>
            <Link to="/admin" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-lg text-sm font-semibold transition-all">
              Launch Console
            </Link>
          </nav>
        </header>

        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/admin" element={<ConsoleLayout />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
