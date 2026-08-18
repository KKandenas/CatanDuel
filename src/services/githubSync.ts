import { GameState } from '../game/types';

export interface GitHubConfig {
  owner: string; // e.g. "username"
  repo: string; // e.g. "CatanDuel"
  filePath?: string; // default "catan_duel_state.json"
  token: string; // GitHub Personal Access Token (PAT)
  gistId?: string; // optional Gist ID
}

export const DEFAULT_GITHUB_CONFIG: GitHubConfig = {
  owner: '',
  repo: '',
  filePath: 'catan_duel_state.json',
  token: '',
};

// LocalStorage helpers for GitHub Config
const STORAGE_KEY = 'catan_duel_github_config';

export function getStoredGitHubConfig(): GitHubConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveGitHubConfig(config: GitHubConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

// Save Game State to GitHub Repo or Gist
export async function saveStateToGitHub(config: GitHubConfig, state: GameState): Promise<{ success: boolean; error?: string }> {
  if (!config.token) {
    return { success: false, error: 'GitHub Access Token is required.' };
  }

  const jsonContent = JSON.stringify(state, null, 2);

  try {
    if (config.gistId) {
      // Sync via Gist
      const res = await fetch(`https://api.github.com/gists/${config.gistId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `token ${config.token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          files: {
            'catan_duel_state.json': {
              content: jsonContent,
            },
          },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return { success: false, error: `Gist sync failed (${res.status}): ${errText}` };
      }
      return { success: true };
    } else {
      // Sync via Repository File
      if (!config.owner || !config.repo) {
        return { success: false, error: 'Repository Owner and Repo Name are required.' };
      }

      const path = config.filePath || 'catan_duel_state.json';
      const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${path}`;

      // Get current file SHA if it exists
      let sha: string | undefined = undefined;
      const getRes = await fetch(apiUrl, {
        headers: {
          'Authorization': `token ${config.token}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (getRes.ok) {
        const getData = await getRes.json();
        sha = getData.sha;
      }

      // Convert content to Base64 (Unicode safe)
      const encodedContent = btoa(unescape(encodeURIComponent(jsonContent)));

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${config.token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Update Catan Duel state (Turn ${state.turnCount} - ${state.activePlayerId})`,
          content: encodedContent,
          sha,
        }),
      });

      if (!putRes.ok) {
        const errText = await putRes.text();
        return { success: false, error: `Repo sync failed (${putRes.status}): ${errText}` };
      }

      return { success: true };
    }
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error syncing with GitHub.' };
  }
}

// Fetch Game State from GitHub
export async function loadStateFromGitHub(config: GitHubConfig): Promise<{ state?: GameState; error?: string }> {
  if (!config.token) {
    return { error: 'GitHub Access Token is missing.' };
  }

  try {
    if (config.gistId) {
      const res = await fetch(`https://api.github.com/gists/${config.gistId}`, {
        headers: {
          'Authorization': `token ${config.token}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });
      if (!res.ok) return { error: `Failed to fetch Gist (${res.status})` };
      const data = await res.json();
      const content = data.files?.['catan_duel_state.json']?.content;
      if (!content) return { error: 'No game state file found in Gist.' };
      const state: GameState = JSON.parse(content);
      return { state };
    } else {
      if (!config.owner || !config.repo) return { error: 'Missing owner/repo info.' };
      const path = config.filePath || 'catan_duel_state.json';
      const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${path}`;

      const res = await fetch(apiUrl, {
        headers: {
          'Authorization': `token ${config.token}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (!res.ok) return { error: `Failed to fetch file from repo (${res.status})` };

      const data = await res.json();
      const rawContent = decodeURIComponent(escape(atob(data.content.replace(/\s/g, ''))));
      const state: GameState = JSON.parse(rawContent);
      return { state };
    }
  } catch (err: any) {
    return { error: err.message || 'Failed to load state from GitHub.' };
  }
}
