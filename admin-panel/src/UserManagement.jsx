import React, { useState, useEffect } from 'react';
import api from './api';

export default function UserManagement() {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data.users);
        } catch (err) {
            console.error('Failed to fetch users', err);
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8 text-left w-full mt-12 bg-slate-800/30 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
            <h2 className="text-2xl font-bold border-b border-slate-700 pb-4 text-slate-200">User Network Access Limits</h2>

            <div className="overflow-x-auto rounded-lg border border-slate-700">
                <table className="w-full text-sm text-left text-slate-300">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-800 border-b border-slate-700">
                        <tr>
                            <th className="px-6 py-3">ID / Username</th>
                            <th className="px-6 py-3">Role</th>
                            <th className="px-6 py-3 text-center">Data Allocated</th>
                            <th className="px-6 py-3 text-center">Data Used</th>
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length === 0 ? (
                            <tr className="bg-slate-900/50">
                                <td colSpan="5" className="px-6 py-8 text-center text-slate-500 italic">
                                    No users found in database. Run `node backend/seed.js` or add directly to DB.
                                </td>
                            </tr>
                        ) : users.map(user => (
                            <tr key={user.id} className="bg-slate-900 border-b border-slate-800 hover:bg-slate-800/80 transition-colors">
                                <td className="px-6 py-4 font-medium text-white">
                                    #{user.id} - {user.username}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${user.role === 'admin' ? 'bg-indigo-900/50 text-indigo-300' : 'bg-slate-700 text-slate-300'}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center text-emerald-400 font-mono">
                                    {user.data_limit_gb} GB
                                </td>
                                <td className="px-6 py-4 text-center text-yellow-500 font-mono">
                                    {(user.data_used_bytes / (1024 * 1024 * 1024)).toFixed(2)} GB
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline">
                                        Edit Limit
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
