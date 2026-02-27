import React, { useState, useEffect } from 'react';
import { FiPower, FiDownload, FiActivity, FiServer, FiLock, FiUser, FiCheckCircle, FiXCircle, FiLoader, FiExternalLink } from 'react-icons/fi';
import axios from 'axios';

// Local Integration Backend URL
const API_BASE = 'http://localhost:3001/api';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeServerName, setActiveServerName] = useState('');

  const [isConnected, setIsConnected] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [threads, setThreads] = useState(15);
  const [isDownloading, setIsDownloading] = useState(false);

  const [downloads, setDownloads] = useState([]);

  // Sync state with local Node daemon on mount
  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Sync SSE progress stream
  useEffect(() => {
    const eventSource = new EventSource(`${API_BASE}/downloads/progress`);
    eventSource.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        setDownloads(data.reverse()); // latest first
      } catch (err) {
        console.error("SSE Parse Error", err);
      }
    };
    return () => eventSource.close();
  }, []);

  const checkStatus = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/status`);
      setIsConnected(data.isConnected);
      if (data.hasToken && data.server) {
        setIsLoggedIn(true);
        setActiveServerName(data.server.name || data.server.ip_address);
      } else {
        setIsLoggedIn(false);
      }
    } catch (e) {
      console.error('Local daemon offline');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const { data } = await axios.post(`${API_BASE}/login`, { username, password });
      setIsLoggedIn(true);
      setActiveServerName(data.server);
    } catch (e) {
      setLoginError(e.response?.data?.error || "Cannot reach Tunnels Control Server");
    }
  };

  const toggleConnection = async () => {
    try {
      if (isConnected) {
        await axios.post(`${API_BASE}/disconnect`);
        setIsConnected(false);
      } else {
        await axios.post(`${API_BASE}/connect`);
        setIsConnected(true);
      }
    } catch (e) {
      alert("Cannot reach local Node daemon. Make sure `node local-server.js` is running.");
    }
  };

  const handleDownload = async (e) => {
    e.preventDefault();
    if (!isConnected) {
      alert("Please connect to the Tunnel Network first.");
      return;
    }

    try {
      setIsDownloading(true);
      await axios.post(`${API_BASE}/download`, { url: downloadUrl, threads });
      setDownloadUrl('');
    } catch (e) {
      alert("Download Failed: " + (e.response?.data?.error || e.message));
    } finally {
      setIsDownloading(false);
    }
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-zinc-950 font-sans antialiased text-zinc-100">
        <div className="absolute inset-0 z-[-1] bg-glow-pulse opacity-100"></div>
        <div className="w-full max-w-md bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20 mb-4 animate-bounce">
              <FiLock className="text-3xl text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Access Node</h1>
            <p className="text-sm text-zinc-400 mt-1">Authenticate to connect to Tunnels Cloud</p>
          </div>

          {loginError && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm">{loginError}</div>}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" />
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} required placeholder="Username" className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Password" className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-lg transition-all shadow-lg shadow-indigo-500/20 mt-6">
              Establish Uplink
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative flex flex-col items-center justify-center py-12 px-6 transition-colors duration-1000 ${isConnected ? 'bg-zinc-950/90' : 'bg-zinc-950'}`}>
      <div className={`absolute inset-0 z-[-1] transition-opacity duration-1000 ${isConnected ? 'connected-glow opacity-100' : 'bg-glow-pulse opacity-100'}`}></div>

      <div className="w-full max-w-2xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden flex flex-col md:flex-row gap-8">

        {/* Left Side: Connection Context */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="text-center md:text-left mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20 mb-4">
              <FiActivity className="text-2xl text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Tunnels Client</h1>
            <p className="text-sm text-zinc-400 mt-1">Accelerate your local network</p>
          </div>

          {/* Big Connection Button */}
          <div className="flex flex-col items-center md:items-start mb-8">
            <button
              onClick={toggleConnection}
              className={`relative group w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-all duration-500 outline-none ${isConnected
                ? 'bg-emerald-500/10 border-2 border-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.4)]'
                : 'bg-zinc-800 border-2 border-zinc-700 hover:border-indigo-500 shadow-xl'
                }`}
            >
              <div className={`absolute inset-0 rounded-full transition-opacity duration-500 ${isConnected ? 'bg-emerald-400/20 animate-ping opacity-20' : 'opacity-0'}`}></div>
              <FiPower className={`text-4xl sm:text-5xl transition-colors duration-500 ${isConnected ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'text-zinc-500 group-hover:text-indigo-400'}`} />
            </button>
            <span className={`mt-4 font-mono text-sm tracking-widest uppercase font-bold ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`}>
              {isConnected ? 'Proxy Active' : 'Disconnected'}
            </span>
          </div>

          {/* Server Info (Visible anyway to show node assignments) */}
          <div className={`transition-all duration-500 overflow-hidden w-full`}>
            <div className="flex flex-col sm:flex-row items-center sm:justify-between p-3 rounded-xl bg-zinc-800/50 border border-zinc-700/50 gap-2 sm:gap-0 text-center sm:text-left">
              <div className="flex items-center space-x-3">
                <FiServer className={isConnected ? "text-emerald-400 text-xl animate-pulse" : "text-zinc-500 text-xl"} />
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Assigned Node</p>
                  <p className={`text-sm font-semibold ${isConnected ? 'text-white' : 'text-zinc-500'}`}>{activeServerName || 'Fetching...'}</p>
                </div>
              </div>
              {isConnected && (
                <div className="sm:text-right">
                  <span className="text-[10px] text-zinc-400">Ping</span>
                  <p className="text-xs text-emerald-400 font-mono">14ms</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Downloader & Library */}
        <div className="flex-1 flex flex-col border-t md:border-t-0 md:border-l border-zinc-800 pt-8 md:pt-0 md:pl-8">
          <h3 className="text-sm font-semibold text-zinc-300 mb-4 flex items-center"><FiDownload className="mr-2" /> Turbo Downloader</h3>

          <form onSubmit={handleDownload} className="space-y-3 mb-6">
            <input
              type="url"
              required
              value={downloadUrl}
              onChange={e => setDownloadUrl(e.target.value)}
              placeholder="Paste URL here..."
              className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder-zinc-600"
            />
            <div className="flex items-center space-x-3">
              <div className="w-1/3 bg-zinc-950/50 border border-zinc-800 rounded-lg px-3 py-2 flex items-center justify-between">
                <span className="text-xs text-zinc-500">Threads</span>
                <input
                  type="number"
                  min="1" max="50"
                  value={threads}
                  onChange={e => setThreads(parseInt(e.target.value) || 1)}
                  className="bg-transparent text-right text-sm text-white font-mono w-8 focus:outline-none p-0 border-0"
                />
              </div>
              <button
                type="submit"
                disabled={isDownloading || !downloadUrl}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-semibold py-2.5 px-4 rounded-lg transition-all shadow-lg shadow-indigo-500/20 text-sm whitespace-nowrap"
              >
                Start Task
              </button>
            </div>
          </form>

          {/* Downloads Library */}
          <div className="flex-1 min-h-[250px] max-h-[350px] overflow-y-auto pr-1 custom-scrollbar">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 sticky top-0 bg-zinc-900/90 py-1 z-10 backdrop-blur-sm">Task Library</h4>

            {downloads.length === 0 ? (
              <div className="text-center text-zinc-600 text-xs py-10">No downloads yet.</div>
            ) : (
              <div className="space-y-3">
                {downloads.map(dl => (
                  <div key={dl.id} className="bg-zinc-950/40 border border-zinc-800/80 rounded-xl p-3 relative overflow-hidden transition-all hover:bg-zinc-950/60">

                    {/* Progress Bar Background */}
                    {dl.status === 'downloading' && (
                      <div
                        className="absolute left-0 top-0 bottom-0 bg-indigo-500/10 transition-all duration-300 ease-out z-0"
                        style={{ width: `${dl.progress}%` }}
                      ></div>
                    )}

                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-xs font-medium text-zinc-200 truncate pr-2" title={dl.fileName}>{dl.fileName}</p>

                        {/* Status Icons */}
                        {dl.status === 'completed' && <FiCheckCircle className="text-emerald-500 flex-shrink-0" />}
                        {dl.status === 'failed' && <FiXCircle className="text-red-500 flex-shrink-0" title={dl.error} />}
                        {dl.status === 'downloading' && <FiLoader className="text-indigo-400 animate-spin flex-shrink-0" />}
                      </div>

                      <div className="flex justify-between flex-wrap items-center mt-2.5">
                        <div className="text-[10px] text-zinc-500 font-mono">
                          {dl.status === 'failed' ? (
                            <span className="text-red-400">Error: {dl.error}</span>
                          ) : (
                            <>
                              {formatBytes(dl.downloadedBytes)} {dl.totalBytes > 0 && `/ ${formatBytes(dl.totalBytes)}`} • {dl.progress}%
                            </>
                          )}
                        </div>

                        {dl.status === 'completed' && (
                          <a
                            href={`http://localhost:3001${dl.path}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center space-x-1 text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded hover:bg-emerald-500/30 transition-colors"
                          >
                            <span>Save File</span>
                            <FiExternalLink />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
