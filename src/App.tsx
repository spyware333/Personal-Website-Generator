import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import CreatorWizard from './components/CreatorWizard';
import { User, Site } from './types';
import { Sparkles, LayoutGrid, Plus, Globe, CheckCircle } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'dashboard' | 'wizard'>('dashboard');
  const [editingSite, setEditingSite] = useState<Site | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Authenticate user session on boot if token is already present
  useEffect(() => {
    const checkSession = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${storedToken}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          setToken(storedToken);
          // Fetch sites for user
          await fetchUserSites(storedToken);
        } else {
          // Token is invalid/expired
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      } catch (err) {
        console.error('Session verify fail:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  // Fetch creator's deployed websites
  const fetchUserSites = async (activeToken: string) => {
    try {
      const response = await fetch('/api/sites', {
        headers: {
          'Authorization': `Bearer ${activeToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSites(data);
      }
    } catch (err) {
      console.error('Fetch sites fail:', err);
    }
  };

  // Login/Registration Success Handler
  const handleLoginSuccess = (newToken: string, loggedUser: User) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(loggedUser);
    fetchUserSites(newToken);
    setView('dashboard');
    triggerToast('Securely authenticated! Welcome to Portfolioly.');
  };

  // Sign out handler
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setSites([]);
    setView('dashboard');
    setEditingSite(null);
    triggerToast('Logged out successfully.');
  };

  // Temporary floating notifications toast helper
  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  // Delete website deployment handler
  const handleDeleteSite = async (siteId: string) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/sites/${siteId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        // Snappy UI visual removal
        setSites(sites.filter(s => s.id !== siteId));
        triggerToast('Website deleted and unrouted successfully!');
      } else {
        const data = await response.json();
        alert(data.error || 'Could not delete details.');
      }
    } catch (err) {
      console.error('Site deletion error:', err);
    }
  };

  // Save new site or update site deployment handler
  const handleSaveSite = async (siteConfig: Omit<Site, 'id' | 'userId'> & { id?: string }) => {
    if (!token) return;
    
    try {
      const isEdit = !!siteConfig.id;
      const url = isEdit ? `/api/sites/${siteConfig.id}` : '/api/sites';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(siteConfig)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Saving configuration to remote cluster failed.');
      }

      // Live refresh the list
      await fetchUserSites(token);
      
      // Reset routing variables
      setView('dashboard');
      setEditingSite(null);
      
      triggerToast(
        isEdit 
          ? 'Deployment configurations successfully updated live!' 
          : 'Brand new portfolio website compiled & deployed successfully!'
      );

    } catch (err: any) {
      alert(err.message || 'Failed to publish details.');
      throw err;
    }
  };

  // Initiates creator wizard routing with fresh configuration or existing site configs
  const handleEditSiteTrigger = (site: Site) => {
    setEditingSite(site);
    setView('wizard');
  };

  const handleCreateNewTrigger = () => {
    setEditingSite(null);
    setView('wizard');
  };

  // Renders beautiful CSS-driven overlay screen while verifying credentials
  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-white space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg animate-bounce">
          <Globe className="h-6 w-6" />
        </div>
        <div className="flex flex-col items-center">
          <h2 className="text-sm font-bold text-gray-900 tracking-tight">Initiating SaaS stack ...</h2>
          <p className="text-[11px] text-gray-400 font-mono mt-1">checking secure JWT credentials</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/20 text-gray-900 flex flex-col font-sans">
      
      {/* Master Top Header navbar */}
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onGoToDashboard={() => { setView('dashboard'); setEditingSite(null); }}
      />

      {/* Floating Dynamic Success Toast Overlay and Notification banners */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-slate-900/95 text-white p-4 shadow-xl border border-slate-800 flex items-center gap-3 animate-fade-in max-w-sm">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-semibold">{successToast}</p>
          </div>
        </div>
      )}

      {/* Primary Routing State switcher */}
      <main className="flex-grow">
        {!user ? (
          <AuthScreen onLoginSuccess={handleLoginSuccess} />
        ) : view === 'dashboard' ? (
          <Dashboard 
            user={user}
            sites={sites}
            onCreateNew={handleCreateNewTrigger}
            onEdit={handleEditSiteTrigger}
            onDelete={handleDeleteSite}
          />
        ) : (
          <CreatorWizard 
            initialSite={editingSite}
            onSave={handleSaveSite}
            onCancel={() => { setView('dashboard'); setEditingSite(null); }}
          />
        )}
      </main>

    </div>
  );
}
