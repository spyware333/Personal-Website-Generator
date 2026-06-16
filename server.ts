import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { dbRun, dbGet, dbAll, initDatabase } from './src/server/db.js';
import { renderHTMLTemplate, SiteData } from './src/server/templates.js';

// Define custom Express request properties for authenticated user storage
interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    username: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'personal-website-generator-secret-2026';
const PORT = 3000;

async function startServer() {
  const app = express();
  
  // Enable express body parsers
  app.use(express.json());
  
  // Boot and initialize SQLite tables
  await initDatabase();

  // Authentication Middleware
  const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <TOKEN>

    if (!token) {
      res.status(401).json({ error: 'Access token missing. Please log in.' });
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string; username: string };
      req.user = decoded;
      next();
    } catch (err) {
      res.status(403).json({ error: 'Invalid or expired session. Please log in again.' });
    }
  };

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================

  // Register endpoint
  app.post('/api/auth/register', async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password, username } = req.body;

      if (!email || !password || !username) {
        res.status(400).json({ error: 'Missing email, password, or username.' });
        return;
      }

      // Quick constraints validation
      const cleanedEmail = email.trim().toLowerCase();
      const cleanedUsername = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');

      if (cleanedUsername.length < 3) {
        res.status(400).json({ error: 'Username must be at least 3 letters/numbers, no spaces or special characters.' });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }

      // Check if user already exists
      const existingUser = await dbGet('SELECT * FROM users WHERE email = ? OR username = ?', [cleanedEmail, cleanedUsername]);
      if (existingUser) {
        if (existingUser.email === cleanedEmail) {
          res.status(409).json({ error: 'An account with this email already exists.' });
        } else {
          res.status(409).json({ error: 'Username is already taken by another creator.' });
        }
        return;
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Save user
      const result = await dbRun(
        'INSERT INTO users (email, password, username) VALUES (?, ?, ?)',
        [cleanedEmail, hashedPassword, cleanedUsername]
      );

      const userId = result.lastID!;

      // Sign the session token
      const token = jwt.sign({ id: userId, email: cleanedEmail, username: cleanedUsername }, JWT_SECRET, {
        expiresIn: '7d',
      });

      res.status(201).json({
        message: 'Account successfully registered!',
        token,
        user: { id: userId, email: cleanedEmail, username: cleanedUsername }
      });
    } catch (error: any) {
      console.error('Registration processing error:', error);
      res.status(500).json({ error: 'Server registration error. Please try again.' });
    }
  });

  // Login endpoint
  app.post('/api/auth/login', async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const cleanedEmail = email.trim().toLowerCase();

      // Find user
      const user = await dbGet('SELECT * FROM users WHERE email = ?', [cleanedEmail]);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      // Verify bcrypt password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      // Sign JWT
      const token = jwt.sign({ id: user.id, email: user.email, username: user.username }, JWT_SECRET, {
        expiresIn: '7d',
      });

      res.status(200).json({
        message: 'Successfully logged in!',
        token,
        user: { id: user.id, email: user.email, username: user.username }
      });
    } catch (error: any) {
      console.error('Login processing error:', error);
      res.status(500).json({ error: 'Server authentication err. Please check credentials and retry.' });
    }
  });

  // Check auth routing status (useful to refresh token of logged-in user on load)
  app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.user });
  });

  // ==========================================
  // PROTECTED WEBSITES ENDPOINTS
  // ==========================================

  // GET all sites of authenticated creator
  app.get('/api/sites', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const sites = await dbAll('SELECT * FROM sites WHERE userId = ? ORDER BY updatedAt DESC', [userId]);

      // Parse JSON fields back to objects for delivery to clients
      const formattedSites = sites.map(site => ({
        ...site,
        skills: JSON.parse(site.skills),
        projects: JSON.parse(site.projects)
      }));

      res.json(formattedSites);
    } catch (error: any) {
      console.error('Error fetching sites:', error);
      res.status(500).json({ error: 'Could not fetch your created sites.' });
    }
  });

  // GET details for a specific site
  app.get('/api/sites/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const site = await dbGet('SELECT * FROM sites WHERE id = ? AND userId = ?', [id, userId]);
      if (!site) {
        res.status(404).json({ error: 'Portfolio not found or unauthorized access.' });
        return;
      }

      res.json({
        ...site,
        skills: JSON.parse(site.skills),
        projects: JSON.parse(site.projects)
      });
    } catch (error) {
      res.status(500).json({ error: 'Could not fetch the requested site.' });
    }
  });

  // POST /sites - create a new website
  app.post('/api/sites', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { title, theme, fullName, jobTitle, bio, skills, projects, profileImage } = req.body;

      if (!title || !fullName) {
        res.status(400).json({ error: 'Website title and Full Name are required.' });
        return;
      }

      const siteId = crypto.randomUUID(); // Unique URL safe identifier for public paths
      const serializedSkills = JSON.stringify(skills || []);
      const serializedProjects = JSON.stringify(projects || []);

      await dbRun(
        `INSERT INTO sites (id, userId, title, theme, fullName, jobTitle, bio, skills, projects, profileImage)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          siteId,
          userId,
          title.trim(),
          theme || 'minimal',
          fullName.trim(),
          (jobTitle || '').trim(),
          (bio || '').trim(),
          serializedSkills,
          serializedProjects,
          (profileImage || '').trim()
        ]
      );

      res.status(201).json({
        message: 'Personal website deployed successfully!',
        siteId,
        username: req.user!.username
      });
    } catch (error: any) {
      console.error('Error creating new site:', error);
      res.status(500).json({ error: 'Could not deploy new website. Try again.' });
    }
  });

  // PUT /sites/:id - edit or update an existing website
  app.put('/api/sites/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const { title, theme, fullName, jobTitle, bio, skills, projects, profileImage } = req.body;

      if (!title || !fullName) {
        res.status(400).json({ error: 'Website title and Full Name are required.' });
        return;
      }

      // Check if site belongs to this user
      const existingSite = await dbGet('SELECT id FROM sites WHERE id = ? AND userId = ?', [id, userId]);
      if (!existingSite) {
        res.status(404).json({ error: 'Site not found or unauthorized.' });
        return;
      }

      const serializedSkills = JSON.stringify(skills || []);
      const serializedProjects = JSON.stringify(projects || []);

      await dbRun(
        `UPDATE sites 
         SET title = ?, theme = ?, fullName = ?, jobTitle = ?, bio = ?, skills = ?, projects = ?, profileImage = ?, updatedAt = CURRENT_TIMESTAMP
         WHERE id = ? AND userId = ?`,
        [
          title.trim(),
          theme || 'minimal',
          fullName.trim(),
          (jobTitle || '').trim(),
          (bio || '').trim(),
          serializedSkills,
          serializedProjects,
          (profileImage || '').trim(),
          id,
          userId
        ]
      );

      res.json({ message: 'Deployment configuration updated successfully!', siteId: id, username: req.user!.username });
    } catch (error: any) {
      console.error('Error updating site:', error);
      res.status(500).json({ error: 'Could not update website deployment.' });
    }
  });

  // DELETE /sites/:id - delete a website
  app.delete('/api/sites/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // Ensure ownership
      const existingSite = await dbGet('SELECT id FROM sites WHERE id = ? AND userId = ?', [id, userId]);
      if (!existingSite) {
        res.status(404).json({ error: 'Portfolio not found or unauthorized.' });
        return;
      }

      await dbRun('DELETE FROM sites WHERE id = ?', [id]);
      res.json({ message: 'Website successfully deleted and removed from global routers.' });
    } catch (error: any) {
      console.error('Error deleting site:', error);
      res.status(500).json({ error: 'Could not delete the requested website.' });
    }
  });

  // ==========================================
  // PUBLIC WEBSITE DEPLOYMENT RENDERER
  // ==========================================

  // Dynamic public page: /site/{username}/{siteId}
  app.get('/site/:username/:siteId', async (req: Request, res: Response): Promise<void> => {
    try {
      const { username, siteId } = req.params;

      // Join users and sites to match username and siteId securely
      const site = await dbGet(
        `SELECT sites.*, users.username 
         FROM sites 
         INNER JOIN users ON sites.userId = users.id 
         WHERE sites.id = ? AND users.username = ?`,
        [siteId, username.trim().toLowerCase()]
      );

      if (!site) {
        res.status(404).send(`
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>404 - Portfolio Not Found</title>
            <script src="https://cdn.tailwindcss.com"></script>
          </head>
          <body class="bg-gray-50 flex items-center justify-center min-h-screen text-gray-800 font-sans p-6">
            <div class="max-w-md w-full bg-white border border-gray-100 rounded-2xl p-8 shadow-sm text-center">
              <span class="text-4xl">🔎</span>
              <h1 class="text-2xl font-bold tracking-tight text-gray-900 mt-4">Website Not Found</h1>
              <p class="text-gray-500 text-sm mt-2 leading-relaxed">The personal website or portfolio you are looking for does not exist or has been removed by the author.</p>
              <div class="mt-8 border-t border-gray-100 pt-6">
                <a href="/" class="text-sm font-semibold text-emerald-600 hover:text-emerald-500 transition">Create Your Own Website →</a>
              </div>
            </div>
          </body>
          </html>
        `);
        return;
      }

      // Compile raw database attributes to rendered beautiful HTML
      const siteConfig: SiteData = {
        title: site.title,
        theme: site.theme,
        fullName: site.fullName,
        jobTitle: site.jobTitle,
        bio: site.bio,
        skills: JSON.parse(site.skills),
        projects: JSON.parse(site.projects),
        profileImage: site.profileImage,
        username: site.username,
        siteId: site.id
      };

      const renderedHtml = renderHTMLTemplate(siteConfig);
      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(renderedHtml);
    } catch (error) {
      console.error('Error rendering public site:', error);
      res.status(500).send('<h1>Internal Server Error</h1><p>Something went wrong compiling this personal portfolio.</p>');
    }
  });

  // Dynamic preview compiler for the live side-by-side editing panel
  app.post('/api/sites/preview', (req: Request, res: Response) => {
    try {
      const { title, theme, fullName, jobTitle, bio, skills, projects, profileImage } = req.body;
      const previewConfig: SiteData = {
        title: title || 'Live Preview',
        theme: theme || 'minimal',
        fullName: fullName || 'Your Name',
        jobTitle: jobTitle || 'Professional Title',
        bio: bio || 'Introduce yourself and share your creative vision...',
        skills: skills || [],
        projects: projects || [],
        profileImage: profileImage || ''
      };
      
      const html = renderHTMLTemplate(previewConfig);
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    } catch (err) {
      res.status(500).json({ error: 'Failed to compile visual preview.' });
    }
  });

  // ==========================================
  // VITE SERVICE OR PRODUCTION MIDDLEWARE
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Personal Website SaaS is fully boot-loaded.`);
    console.log(`🌐 local endpoint: http://localhost:${PORT}`);
    console.log(`======================================================\n`);
  });
}

startServer();
