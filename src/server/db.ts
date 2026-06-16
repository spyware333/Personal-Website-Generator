import fs from 'fs';
import path from 'path';

// Absolute or relative database file path
const dbPath = path.resolve(process.cwd(), 'database.json');

interface User {
  id: number;
  email: string;
  password: string;
  username: string;
  createdAt: string;
}

interface Site {
  id: string;
  userId: number;
  title: string;
  theme: string;
  fullName: string;
  jobTitle: string;
  bio: string;
  skills: string; // JSON string
  projects: string; // JSON string
  profileImage: string;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseState {
  users: User[];
  sites: Site[];
}

let state: DatabaseState = {
  users: [],
  sites: []
};

// Safe persistence helper
function loadDatabase() {
  try {
    if (fs.existsSync(dbPath)) {
      const content = fs.readFileSync(dbPath, 'utf-8');
      state = JSON.parse(content);
      if (!state.users) state.users = [];
      if (!state.sites) state.sites = [];
    } else {
      saveDatabase();
    }
  } catch (err) {
    console.error('Error loading JSON database:', err);
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving JSON database:', err);
  }
}

// Wrap operations in Promise-based functions conforming to SQLite interfaces
export const dbRun = async (sql: string, params: any[] = []): Promise<{ lastID?: number; changes?: number }> => {
  const normSql = sql.trim().replace(/\s+/g, ' ');

  // 1. CREATE TABLES stub
  if (normSql.includes('CREATE TABLE')) {
    return { changes: 0 };
  }

  // 2. INSERT INTO users
  if (normSql.includes('INSERT INTO users')) {
    const [email, password, username] = params;
    const id = state.users.length > 0 ? Math.max(...state.users.map(u => u.id)) + 1 : 1;
    const newUser: User = {
      id,
      email,
      password,
      username,
      createdAt: new Date().toISOString()
    };
    state.users.push(newUser);
    saveDatabase();
    return { lastID: id, changes: 1 };
  }

  // 3. INSERT INTO sites
  if (normSql.includes('INSERT INTO sites')) {
    const [id, userId, title, theme, fullName, jobTitle, bio, skills, projects, profileImage] = params;
    
    // Remove if there's any pre-existing entry with specific ID (just to be safe against double inserts or primary key constraints)
    state.sites = state.sites.filter(s => s.id !== id);

    const newSite: Site = {
      id,
      userId: Number(userId),
      title,
      theme,
      fullName,
      jobTitle,
      bio,
      skills,
      projects,
      profileImage,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    state.sites.push(newSite);
    saveDatabase();
    return { changes: 1 };
  }

  // 4. UPDATE sites
  if (normSql.includes('UPDATE sites')) {
    const [title, theme, fullName, jobTitle, bio, skills, projects, profileImage, id, userId] = params;
    const index = state.sites.findIndex(s => s.id === id && s.userId === Number(userId));
    if (index !== -1) {
      state.sites[index] = {
        ...state.sites[index],
        title,
        theme,
        fullName,
        jobTitle,
        bio,
        skills,
        projects,
        profileImage,
        updatedAt: new Date().toISOString()
      };
      saveDatabase();
      return { changes: 1 };
    }
    return { changes: 0 };
  }

  // 5. DELETE sites
  if (normSql.includes('DELETE FROM sites')) {
    const [id] = params;
    const initialLen = state.sites.length;
    state.sites = state.sites.filter(s => s.id !== id);
    if (state.sites.length !== initialLen) {
      saveDatabase();
      return { changes: initialLen - state.sites.length };
    }
    return { changes: 0 };
  }

  console.warn('Unhandled SQL execution:', sql, params);
  return { changes: 0 };
};

export const dbGet = async <T = any>(sql: string, params: any[] = []): Promise<T | undefined> => {
  const normSql = sql.trim().replace(/\s+/g, ' ');

  // 1. SELECT sites + INNER JOIN users
  if (normSql.includes('INNER JOIN users')) {
    const [siteId, username] = params;
    const site = state.sites.find(s => s.id === siteId);
    if (!site) return undefined;
    const user = state.users.find(u => u.id === site.userId);
    if (!user || user.username.toLowerCase() !== username.toLowerCase()) return undefined;
    return {
      ...site,
      username: user.username
    } as unknown as T;
  }

  // 2. SELECT FROM users (email OR username)
  if (normSql.includes('FROM users') && (normSql.includes('email =') && normSql.includes('username ='))) {
    const [email, username] = params;
    const user = state.users.find(u => u.email === email || u.username === username);
    return user as unknown as T | undefined;
  }

  // 3. SELECT FROM users (email)
  if (normSql.includes('FROM users') && normSql.includes('email =')) {
    const [email] = params;
    const user = state.users.find(u => u.email === email);
    return user as unknown as T | undefined;
  }

  // 4. SELECT FROM sites (id AND userId)
  if (normSql.includes('FROM sites') && normSql.includes('id =') && normSql.includes('userId =')) {
    const [id, userId] = params;
    const site = state.sites.find(s => s.id === id && s.userId === Number(userId));
    if (!site) return undefined;
    
    // Check if the query specifically seeks only 'id'
    if (normSql.startsWith('SELECT id FROM sites')) {
      return { id: site.id } as unknown as T;
    }
    return site as unknown as T;
  }

  console.warn('Unhandled SQL query for single row:', sql, params);
  return undefined;
};

export const dbAll = async <T = any>(sql: string, params: any[] = []): Promise<T[]> => {
  const normSql = sql.trim().replace(/\s+/g, ' ');

  // 1. SELECT FROM sites owned by userId
  if (normSql.includes('FROM sites') && normSql.includes('userId =')) {
    const [userId] = params;
    const list = state.sites.filter(s => s.userId === Number(userId));
    // Sort logic
    if (normSql.includes('ORDER BY updatedAt DESC')) {
      list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
    return list as unknown as T[];
  }

  console.warn('Unhandled SQL query for multiple rows:', sql, params);
  return [];
};

// Initialize the database tables on start
export async function initDatabase() {
  try {
    loadDatabase();
    console.log('JSON File-based database successfully loaded and initialized at:', dbPath);
  } catch (error) {
    console.error('Failed to initialize JSON database:', error);
  }
}
