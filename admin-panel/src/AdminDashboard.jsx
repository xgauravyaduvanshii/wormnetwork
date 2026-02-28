import React, { useState, useEffect } from 'react';
import api from './api';

export default function AdminDashboard() {
    const [servers, setServers] = useState([]);
    const [loading, setLoading] = useState(false);

    const [newServer, setNewServer] = useState({
        name: '', ip_address: '', ssh_username: '', ssh_password: '', region: ''
    });

    useEffect(() => {
        fetchServers();
    }, []);

    const fetchServers = async () => {
        try {
            const res = await api.get('/admin/servers');
            setServers(res.data.servers);
        } catch (err) {
            console.error('Failed to fetch servers', err);
        }
    };

    const handleAddServer = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/admin/servers', newServer);
            alert('Server added and connection verified!');
            fetchServers();
            setNewServer({ name: '', ip_address: '', ssh_username: '', ssh_password: '', region: '' });
        } catch (err) {
            alert('Failed to add server. Bad credentials or IP.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Remove this tunnel node?')) {
            await api.delete(`/admin/servers/${id}`);
            fetchServers();
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8 text-left">
            <h2 className="text-3xl font-bold border-b border-slate-700 pb-4">Manage EC2 Tunnel Nodes</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
                    <h3 className="text-xl font-semibold mb-4 text-indigo-400">Add New Node</h3>
                    <form onSubmit={handleAddServer} className="space-y-4">
                        <input className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" placeholder="Node Name (e.g. EC2-Mumbai)" value={newServer.name} onChange={e => setNewServer({ ...newServer, name: e.target.value })} required />
                        <input className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" placeholder="IP Address" value={newServer.ip_address} onChange={e => setNewServer({ ...newServer, ip_address: e.target.value })} required />
                        <input className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" placeholder="SSH Username" value={newServer.ssh_username} onChange={e => setNewServer({ ...newServer, ssh_username: e.target.value })} required />
                        <input className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" type="password" placeholder="SSH Password / Key (Path)" value={newServer.ssh_password} onChange={e => setNewServer({ ...newServer, ssh_password: e.target.value })} required />
                        <input className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" placeholder="Region (ap-south-1)" value={newServer.region} onChange={e => setNewServer({ ...newServer, region: e.target.value })} required />

                        <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 py-2 rounded font-bold transition-all">
                            {loading ? 'Verifying SSH...' : 'Deploy Node'}
                        </button>
                    </form>
                </div>

                <div className="md:col-span-2 space-y-4">
                    <h3 className="text-xl font-semibold text-indigo-400">Active Tunnel Network</h3>
                    {servers.length === 0 ? (
                        <div className="p-8 border border-dashed border-slate-600 rounded-xl text-center text-slate-500">
                            No active EC2 nodes found. Add one to accelerate the network.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {servers.map(s => (
                                <div key={s.id} className="bg-slate-800 border border-slate-700 p-4 rounded-xl flex flex-col justify-between shadow-lg relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="font-bold text-lg">{s.name}</h4>
                                            <p className="text-xs text-slate-400">{s.ip_address}</p>
                                        </div>
                                        <span className="bg-slate-900 text-green-400 text-xs px-2 py-1 rounded font-mono border border-green-500/30">
                                            {s.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center mt-2 border-t border-slate-700 pt-3">
                                        <div className="text-xs text-slate-400">
                                            Load: <span className="text-white font-bold">{s.current_load} Conns</span>
                                        </div>
                                        <button onClick={() => handleDelete(s.id)} className="text-xs bg-red-500/20 text-red-400 hover:bg-red-500/40 px-3 py-1 rounded transition-colors">
                                            Revoke
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
