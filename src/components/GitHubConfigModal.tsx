import React, { useState } from 'react';
import { GitHubConfig, saveGitHubConfig } from '../services/githubSync';
import { Save, X, Key, FolderGit2 } from 'lucide-react';

interface GitHubConfigModalProps {
  initialConfig: GitHubConfig;
  isOpen: boolean;
  onClose: () => void;
  onSaveConfig: (config: GitHubConfig) => void;
}

export const GitHubConfigModal: React.FC<GitHubConfigModalProps> = ({
  initialConfig,
  isOpen,
  onClose,
  onSaveConfig,
}) => {
  const [owner, setOwner] = useState(initialConfig.owner || '');
  const [repo, setRepo] = useState(initialConfig.repo || 'CatanDuel');
  const [filePath, setFilePath] = useState(initialConfig.filePath || 'catan_duel_state.json');
  const [token, setToken] = useState(initialConfig.token || '');
  const [gistId, setGistId] = useState(initialConfig.gistId || '');

  if (!isOpen) return null;

  const handleSave = () => {
    const newConfig: GitHubConfig = {
      owner: owner.trim(),
      repo: repo.trim(),
      filePath: filePath.trim(),
      token: token.trim(),
      gistId: gistId.trim() || undefined,
    };
    saveGitHubConfig(newConfig);
    onSaveConfig(newConfig);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none">
      <div className="bg-amber-950 border-2 border-amber-700 p-6 rounded-2xl max-w-lg w-full shadow-2xl text-amber-100">
        <div className="flex justify-between items-center mb-4 border-b border-amber-800 pb-3">
          <h3 className="font-bold text-lg flex items-center space-x-2 text-amber-200">
            <FolderGit2 className="w-5 h-5 text-amber-400" />
            <span>Connect Directly to GitHub</span>
          </h3>
          <button onClick={onClose} className="text-amber-400 hover:text-amber-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-amber-300/80 mb-4 leading-relaxed">
          Play Catan Duel across two iPads by connecting directly to GitHub. The game state will be stored and synchronized automatically in your GitHub repository or Gist file.
        </p>

        <div className="space-y-3 mb-6 text-xs font-bold">
          <div>
            <label className="block mb-1 text-amber-300">GitHub Personal Access Token (PAT):</label>
            <div className="relative">
              <Key className="w-4 h-4 absolute left-3 top-2.5 text-amber-500" />
              <input
                type="password"
                value={token}
                onChange={e => setToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                className="w-full bg-amber-900/90 border border-amber-700 rounded-lg pl-9 pr-3 py-2 text-amber-100 font-mono text-xs focus:ring-2 focus:ring-amber-400 outline-none"
              />
            </div>
            <span className="text-[10px] font-normal text-amber-400/60 mt-1 block">
              Requires 'repo' or 'gist' permission token from GitHub.
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-amber-300">Repository Owner / Username:</label>
              <input
                type="text"
                value={owner}
                onChange={e => setOwner(e.target.value)}
                placeholder="e.g. githubusername"
                className="w-full bg-amber-900/90 border border-amber-700 rounded-lg px-3 py-2 text-amber-100 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
              />
            </div>

            <div>
              <label className="block mb-1 text-amber-300">Repository Name:</label>
              <input
                type="text"
                value={repo}
                onChange={e => setRepo(e.target.value)}
                placeholder="CatanDuel"
                className="w-full bg-amber-900/90 border border-amber-700 rounded-lg px-3 py-2 text-amber-100 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-amber-300">State File Path in Repository:</label>
            <input
              type="text"
              value={filePath}
              onChange={e => setFilePath(e.target.value)}
              placeholder="catan_duel_state.json"
              className="w-full bg-amber-900/90 border border-amber-700 rounded-lg px-3 py-2 text-amber-100 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          <div className="border-t border-amber-800/80 pt-3">
            <label className="block mb-1 text-amber-300">OR Gist ID (Optional):</label>
            <input
              type="text"
              value={gistId}
              onChange={e => setGistId(e.target.value)}
              placeholder="e.g. 8f92a10b..."
              className="w-full bg-amber-900/90 border border-amber-700 rounded-lg px-3 py-2 text-amber-100 text-xs focus:ring-2 focus:ring-amber-400 outline-none font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 border-t border-amber-800 pt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-900 hover:bg-amber-800 rounded-xl text-xs font-bold text-amber-300"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-amber-950 font-black rounded-xl text-xs flex items-center space-x-1.5 uppercase tracking-wide shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Save & Connect</span>
          </button>
        </div>
      </div>
    </div>
  );
};
