import React, { useState } from 'react';
import { 
  Plus, Globe, ExternalLink, Calendar, Trash2, Edit3, Download, Copy, Check, FileCode, MonitorSmartphone 
} from 'lucide-react';
import { Site, User } from '../types';
import { renderHTMLTemplate } from '../utils/templates';

interface DashboardProps {
  user: User;
  sites: Site[];
  onCreateNew: () => void;
  onEdit: (site: Site) => void;
  onDelete: (siteId: string) => void;
}

export default function Dashboard({ user, sites, onCreateNew, onEdit, onDelete }: DashboardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Copy site deployment URL to clipboard
  const handleCopyLink = (site: Site) => {
    // Generate full URL
    const publicUrl = `${window.location.origin}/site/${user.username}/${site.id}`;
    navigator.clipboard.writeText(publicUrl);
    setCopiedId(site.id);
    setTimeout(() => {
      setCopiedId(null);
    }, 1500);
  };

  // Triggers standalone export download from the client
  const handleDownloadHtml = (site: Site) => {
    try {
      const htmlContent = renderHTMLTemplate({
        title: site.title,
        theme: site.theme,
        fullName: site.fullName,
        jobTitle: site.jobTitle,
        bio: site.bio,
        skills: site.skills,
        projects: site.projects,
        profileImage: site.profileImage,
        username: user.username,
        siteId: site.id
      });

      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
      const link = document.createElement('a');
      const safeName = site.fullName.toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
      
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', `${safeName}_portfolio.html`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Error bundling your standalone portfolio exporter. Retry.');
    }
  };

  // Convert theme keys into gorgeous visual badges
  const getThemeBadge = (theme: string) => {
    switch (theme) {
      case 'tech':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950 px-2.5 py-1 text-xs font-mono font-bold text-emerald-400 border border-emerald-900/40">
            Tech Cyberpunk
          </span>
        );
      case 'warm':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-serif font-bold text-amber-800 border border-amber-200/50">
            Warm Serene
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800 border border-slate-200">
            Swiss Minimal
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      
      {/* Upper Dashboard Heading row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-8 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Your Portfolio Deck</h1>
          <p className="text-sm text-gray-500 mt-1 max-w-lg">
            Deploy, edit, and export single-page personal portfolios. Each deployment generates a permanent public URL instantly.
          </p>
        </div>
        
        <button
          onClick={onCreateNew}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4.5 py-3 text-sm font-semibold text-white shadow-xs hover:from-emerald-700 hover:to-teal-700 active:scale-95 transition cursor-pointer"
          id="btn-create-site-hero"
        >
          <Plus className="h-4.5 w-4.5 stroke-[2.5px]" />
          <span>Deploy New Website</span>
        </button>
      </div>

      {/* Numerical Stats overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        
        <div className="bg-white border border-gray-100 p-6 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Sites Deployed</p>
            <h3 className="text-3xl font-extrabold text-gray-900 mt-1">{sites.length}</h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <Globe className="h-5.5 w-5.5" />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">SaaS Subscription</p>
            <h3 className="text-base font-extrabold text-emerald-700 mt-2 bg-emerald-50 px-2.5 py-1 rounded-lg inline-block">Developer Tier (PRO)</h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <MonitorSmartphone className="h-5.5 w-5.5" />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Creator Account Handle</p>
            <h3 className="text-sm font-mono font-bold text-gray-700 mt-2 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg inline-block">
              site/{user.username}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center border border-slate-100">
            <Plus className="h-5.5 w-5.5" />
          </div>
        </div>

      </div>

      {/* Sites Listing or Empty State */}
      {sites.length === 0 ? (
        <div className="text-center bg-white border border-gray-100 rounded-2xl p-16 shadow-2xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 mb-5">
            <FileCode className="h-7 w-7" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">No websites deployed yet</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto mt-2 leading-relaxed">
            Fill out our developer form and generate a highly aesthetic, completely responsive hosted portfolio in less than 30 seconds.
          </p>
          <button
            onClick={onCreateNew}
            className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-gray-950 px-4.5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-gray-900 active:scale-95 transition cursor-pointer"
            id="btn-create-site-empty"
          >
            <Plus className="h-4 w-4" />
            <span>Generate Portfolio Now</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sites.map((site) => {
            const publicUrl = `${window.location.origin}/site/${user.username}/${site.id}`;
            return (
              <div 
                key={site.id} 
                className="bg-white border border-gray-100 hover:border-gray-200 rounded-2xl shadow-2xs hover:shadow-xs transition duration-300 overflow-hidden flex flex-col justify-between"
                id={`site-card-${site.id}`}
              >
                <div>
                  {/* Decorative card header showing selection theme styles */}
                  <div className={`h-2.5 w-full ${
                    site.theme === 'tech' 
                      ? 'bg-emerald-500' 
                      : site.theme === 'warm' 
                        ? 'bg-amber-500' 
                        : 'bg-zinc-800'
                  }`} />
                  
                  {/* Content details */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        {getThemeBadge(site.theme)}
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {site.createdAt ? new Date(site.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Just Now'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 tracking-tight leading-snug line-clamp-1 mb-1" title={site.title}>
                      {site.title}
                    </h3>
                    <p className="text-xs text-gray-500 font-medium mb-3">
                      Designed for {site.fullName} — {site.jobTitle || 'Web Expert'}
                    </p>

                    {/* Site URL field */}
                    <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-gray-50 border border-gray-100 p-2.5">
                      <span className="text-[11px] font-mono font-medium text-gray-500 select-all truncate">
                        site/{user.username}/{site.id.substring(0, 8)}...
                      </span>
                      <div className="flex items-center gap-1 text-gray-400">
                        <button
                          onClick={() => handleCopyLink(site)}
                          className="p-1.5 hover:text-emerald-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-100 transition"
                          title="Copy secure link to share"
                          id={`btn-copy-link-${site.id}`}
                        >
                          {copiedId === site.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <a
                          href={publicUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 hover:text-emerald-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-100 transition"
                          title="View live portfolio website"
                          id={`btn-view-url-${site.id}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Edit, Download, Delete Controls row */}
                <div className="border-t border-gray-50 px-6 py-4 bg-gray-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onEdit(site)}
                      className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition cursor-pointer"
                      id={`btn-edit-${site.id}`}
                      title="Edit template fields"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDownloadHtml(site)}
                      className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-emerald-700 transition cursor-pointer"
                      id={`btn-download-${site.id}`}
                      title="Download clean HTML file Offline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Export</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm('Are you absolutely sure you want to delete this deployed website forever? This action cannot be undone.')) {
                        onDelete(site.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-white border border-transparent hover:border-red-100 transition cursor-pointer"
                    id={`btn-delete-${site.id}`}
                    title="Remove portfolio immediately"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
