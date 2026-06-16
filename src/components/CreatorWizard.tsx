import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, ArrowRight, Save, Plus, X, Laptop, ShieldCheck, Sparkles, Image, Check, FileDown, Eye, AlertCircle
} from 'lucide-react';
import { Site, Project } from '../types';
import { renderHTMLTemplate } from '../utils/templates';

interface CreatorWizardProps {
  initialSite?: Site | null; // If editing, we supply this
  onSave: (siteData: Omit<Site, 'id' | 'userId'> & { id?: string }) => Promise<void>;
  onCancel: () => void;
}

// Preset Handpicked Unsplash Profile Images for convenience
const PROFILE_PRESETS = [
  { name: 'Minimalist', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80' },
  { name: 'Modern Tech', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80' },
  { name: 'Creative Designer', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80' },
  { name: 'Technical Lead', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80' },
];

export default function CreatorWizard({ initialSite, onSave, onCancel }: CreatorWizardProps) {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields State
  const [title, setTitle] = useState(initialSite?.title || '');
  const [theme, setTheme] = useState<'minimal' | 'tech' | 'warm'>(initialSite?.theme || 'minimal');
  const [fullName, setFullName] = useState(initialSite?.fullName || '');
  const [jobTitle, setJobTitle] = useState(initialSite?.jobTitle || '');
  const [bio, setBio] = useState(initialSite?.bio || '');
  const [profileImage, setProfileImage] = useState(initialSite?.profileImage || PROFILE_PRESETS[0].url);
  
  // Skills list state
  const [skills, setSkills] = useState<string[]>(initialSite?.skills || ['React', 'TypeScript', 'Node.js', 'Tailwind CSS']);
  const [newSkill, setNewSkill] = useState('');

  // Projects list state
  const [projects, setProjects] = useState<Project[]>(
    initialSite?.projects || [
      { title: 'Portfolio Generator SaaS', description: 'Built an elegant React platform enabling software professionals to generate and deploy HTML portfolios instantly.' },
      { title: 'Interactive Learning Platform', description: 'Engineered a real-time coding playground that teaches computer science fundamentals interactively.' }
    ]
  );
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  // Iframe Live Preview state compiler
  const [srcdoc, setSrcdoc] = useState('');
  
  // Re-compile HTML template preview whenever state edits occur
  useEffect(() => {
    const rawCompiledHtml = renderHTMLTemplate({
      title: title || `${fullName || 'Your Name'}'s Portfolio`,
      theme,
      fullName: fullName || 'Your Name',
      jobTitle: jobTitle || 'Professional Job Title',
      bio: bio || 'Welcome to my deployed personal portfolio page. This text will update instantly as you fill the bio field.',
      skills,
      projects,
      profileImage
    });
    setSrcdoc(rawCompiledHtml);
  }, [title, theme, fullName, jobTitle, bio, skills, projects, profileImage]);

  // Skill Tags Handlers
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  // Projects Dynamic Array handlers
  const handleAddProject = () => {
    if (!newProjectTitle.trim() || !newProjectDesc.trim()) {
      setError('Project requires both a clear Title and Description.');
      return;
    }
    setProjects([...projects, { title: newProjectTitle.trim(), description: newProjectDesc.trim() }]);
    setNewProjectTitle('');
    setNewProjectDesc('');
    setError(null);
  };

  const handleRemoveProject = (index: number) => {
    setProjects(projects.filter((_, idx) => idx !== index));
  };

  // On Save and deploy action
  const handleDeploy = async () => {
    setError(null);
    if (!title.trim()) {
      setError('Please provide a Portfolio Title.');
      setStep(1);
      return;
    }
    if (!fullName.trim()) {
      setError('Please enter your Full Name.');
      setStep(1);
      return;
    }
    if (skills.length === 0) {
      setError('Add at least one professional skill tag before publishing.');
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        id: initialSite?.id || undefined,
        title: title.trim(),
        theme,
        fullName: fullName.trim(),
        jobTitle: jobTitle.trim(),
        bio: bio.trim(),
        skills,
        projects,
        profileImage: profileImage.trim()
      });
    } catch (err: any) {
      setError(err.message || 'Could not save deployment configurations.');
    } finally {
      setSubmitting(false);
    }
  };

  // Immediate Client-Side Download HTML action
  const handleLocalDownload = () => {
    const blob = new Blob([srcdoc], { type: 'text/html;charset=utf-8;' });
    const link = document.createElement('a');
    const safeName = (fullName || 'unnamed').toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `${safeName}_instant_portfolio.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Upper Navigation Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5 mb-8">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-gray-400 hover:text-gray-900 font-semibold text-sm transition cursor-pointer"
          id="btn-wizard-back-dashboard"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Exit Editor & Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs font-mono text-gray-400 sm:inline-block">
            DEPLOYMENT STATE CONTEXT: {initialSite ? 'UPDATING_SITE' : 'CREATING_NEW_SITE'}
          </span>
          <button
            onClick={handleDeploy}
            disabled={submitting}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 transition cursor-pointer"
            id="btn-wizard-header-deploy"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{initialSite ? 'Publish Updates' : 'Deploy Portfolio'}</span>
          </button>
        </div>
      </div>

      {/* Split Columns Grid: Form on Left (md:5cols), Live IFrame Simulated Frame on Right (md:7cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Dynamic Workspace Stepper Form */}
        <div className="lg:col-span-5 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
          
          {/* Progress Indicators Header */}
          <div className="border-b border-gray-50 pb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                Step {step} of 4 — {step === 1 ? 'General Style' : step === 2 ? 'About & Skills' : step === 3 ? 'Works' : 'Avatar Pic'}
              </span>
              <span className="text-xs text-gray-400 font-semibold">{Math.round((step / 4) * 100)}% Complete</span>
            </div>
            {/* Visual Progress Bar */}
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300" 
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>

          {/* Form Error Toast Inside Panel */}
          {error && (
            <div className="rounded-xl bg-amber-50 p-3.5 border border-amber-100 text-xs text-amber-800 flex items-start gap-2 animate-shake">
              <AlertCircle className="h-4.5 w-4.5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold">Validation Notice: </span>
                {error}
              </div>
            </div>
          )}

          {/* STEP 1: GENERAL IDENTITY & MODERN STYLES */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in" id="step-1-form">
              
              {/* Theme Selector UI Cards */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Select Visual Layout Theme
                </label>
                <div className="grid grid-cols-3 gap-3">
                  
                  {/* Swiss Minimal Card */}
                  <button
                    type="button"
                    onClick={() => setTheme('minimal')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer hover:border-gray-300 ${
                      theme === 'minimal' 
                        ? 'border-emerald-600 bg-emerald-50/20 text-emerald-950 ring-1 ring-emerald-500' 
                        : 'border-gray-200 text-gray-600'
                    }`}
                    id="theme-select-minimal"
                  >
                    <div className="h-5.5 w-5.5 rounded-full bg-gray-900 mb-2 border border-gray-100 flex items-center justify-center">
                      <span className="text-[10px] font-mono font-bold text-white">Ch</span>
                    </div>
                    <span className="text-xs font-bold font-sans">Swiss Slate</span>
                    <span className="text-[9px] text-gray-400 font-mono mt-0.5">Minimalist</span>
                  </button>

                  {/* Dark Cyber Card */}
                  <button
                    type="button"
                    onClick={() => setTheme('tech')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer hover:border-gray-300 ${
                      theme === 'tech' 
                        ? 'border-emerald-600 bg-emerald-50/20 text-emerald-950 ring-1 ring-emerald-500' 
                        : 'border-gray-200 text-gray-600'
                    }`}
                    id="theme-select-tech"
                  >
                    <div className="h-5.5 w-5.5 rounded-full bg-emerald-950 mb-2 border border-emerald-800 flex items-center justify-center">
                      <span className="text-[10px] font-mono font-bold text-emerald-400">&gt;_</span>
                    </div>
                    <span className="text-xs font-bold font-mono">Tech Noir</span>
                    <span className="text-[9px] text-gray-400 font-mono mt-0.5">Dark Cyber</span>
                  </button>

                  {/* Warm Editorial Card */}
                  <button
                    type="button"
                    onClick={() => setTheme('warm')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer hover:border-gray-300 ${
                      theme === 'warm' 
                        ? 'border-emerald-600 bg-emerald-50/20 text-emerald-950 ring-1 ring-emerald-500' 
                        : 'border-gray-200 text-gray-600'
                    }`}
                    id="theme-select-warm"
                  >
                    <div className="h-5.5 w-5.5 rounded-full bg-amber-50 mb-2 border border-amber-200 flex items-center justify-center">
                      <span className="text-[10px] font-serif font-bold italic text-amber-800">Aa</span>
                    </div>
                    <span className="text-xs font-bold font-serif italic">Serene Editorial</span>
                    <span className="text-[9px] text-gray-400 font-mono mt-0.5">Warm Beige</span>
                  </button>

                </div>
              </div>

              {/* Deployment Title */}
              <div className="space-y-1.5">
                <label htmlFor="input-site-title" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Website Deployment Name
                </label>
                <input
                  id="input-site-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2 px-3 text-sm font-medium text-gray-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden"
                  placeholder="e.g. My Technical Engineering Hub"
                />
              </div>

              {/* Creator Full Name */}
              <div className="space-y-1.5">
                <label htmlFor="input-full-name" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Your Full Name
                </label>
                <input
                  id="input-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2 px-3 text-sm font-medium text-gray-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden"
                  placeholder="e.g. Richard Hendricks"
                />
              </div>

              {/* Creator Job Title */}
              <div className="space-y-1.5">
                <label htmlFor="input-job-title" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Professional job Title
                </label>
                <input
                  id="input-job-title"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2 px-3 text-sm font-medium text-gray-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden"
                  placeholder="e.g. Principal Systems Architect"
                />
              </div>

            </div>
          )}

          {/* STEP 2: STORY DESCRIPTION & SKILLS TAGS */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in" id="step-2-form">
              
              {/* Narrative Bio */}
              <div className="space-y-1.5">
                <label htmlFor="input-bio" className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex justify-between">
                  <span>narrative biography / about summary</span>
                  <span className="text-[10px] text-gray-400 lowercase italic">markdown linebreaks supported</span>
                </label>
                <textarea
                  id="input-bio"
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2 px-3 text-sm font-medium text-gray-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden resize-none"
                  placeholder="Share a compelling 2-3 sentence overview of who you are, what problems you solve, and what sets your craftsmanship apart..."
                />
              </div>

              {/* Skills Tag Input Engine */}
              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Key focal skills & Tools
                </label>
                
                {/* Visual Skills Tag List */}
                <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-gray-50 border border-gray-100 min-h-[50px]">
                  {skills.map((skill, index) => (
                    <span 
                      key={index} 
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-700 shadow-3xs"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-gray-400 hover:text-red-500 transition cursor-pointer"
                        title="Remove skill tag"
                        id={`btn-remove-skill-${skill.replace(/\s+/g, '-')}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  {skills.length === 0 && (
                    <p className="text-[11px] text-gray-400 italic my-auto">No training skills added. Type bellow to populate inventory...</p>
                  )}
                </div>

                {/* Skill tag submission input */}
                <div className="flex gap-2">
                  <input
                    id="input-tag-adder"
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-900 focus:border-emerald-500 focus:outline-hidden"
                    placeholder="e.g. Kubernetes, React Hooks, D3.js"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:text-emerald-600 px-3 py-2 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                    id="btn-add-skill-tag"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* STEP 3: WORK PORTFOLIO DETAILS */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in" id="step-3-form">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block pb-1 border-b border-gray-100">
                Selected works & Featured Projects
              </label>

              {/* Existing projects list */}
              {projects.length > 0 && (
                <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
                  {projects.map((proj, index) => (
                    <div 
                      key={index}
                      className="p-3 bg-gray-50 border border-gray-100 rounded-xl relative hover:border-gray-200 transition"
                    >
                      <button
                        type="button"
                        onClick={() => handleRemoveProject(index)}
                        className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition cursor-pointer"
                        id={`btn-remove-proj-${index}`}
                        title="Remove project"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <h4 className="text-xs font-bold text-gray-900 pr-5 truncate">{proj.title}</h4>
                      <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">{proj.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Project addition sub-form */}
              <div className="p-4 bg-emerald-50/10 border border-emerald-500/10 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-emerald-800 tracking-wide flex items-center gap-1.5">
                  <Laptop className="h-3.5 w-3.5" />
                  <span>Add New Work Specification</span>
                </h4>
                
                <div className="space-y-1">
                  <label htmlFor="input-proj-title" className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Project Title</label>
                  <input
                    id="input-proj-title"
                    type="text"
                    value={newProjectTitle}
                    onChange={(e) => setNewProjectTitle(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-950 focus:border-emerald-500 focus:outline-hidden"
                    placeholder="e.g. Antigravity Agent Core"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="input-proj-desc" className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Brief Description</label>
                  <textarea
                    id="input-proj-desc"
                    rows={2}
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-950 focus:border-emerald-500 focus:outline-hidden resize-none"
                    placeholder="Provide a clear, rich sentence describing what you constructed, tools integrated, and product results..."
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddProject}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 py-2 text-xs font-bold text-white transition cursor-pointer"
                  id="btn-add-project-row"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Save Project to Portfolio</span>
                </button>
              </div>

            </div>
          )}

          {/* STEP 4: PROFILE PICTURE PRESETS & FINALIZATION */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in" id="step-4-form">
              
              {/* Profile Image input section */}
              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Image className="h-4 w-4" />
                  <span>Choose Profile avatar representation</span>
                </label>

                {/* Handpicked professional preset options */}
                <div className="grid grid-cols-4 gap-3 bg-gray-50 border border-gray-100 p-3 rounded-2xl">
                  {PROFILE_PRESETS.map((preset, idx) => {
                    const isSelected = profileImage === preset.url;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setProfileImage(preset.url)}
                        className={`group relative rounded-xl overflow-hidden aspect-square border-2 transition cursor-pointer ${
                          isSelected ? 'border-emerald-500 shadow-sm' : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                        id={`btn-preset-pic-${idx}`}
                        title={`Select profile picture ${preset.name}`}
                      >
                        <img 
                          src={preset.url} 
                          alt={preset.name} 
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-110" 
                        />
                        {isSelected && (
                          <div className="absolute inset-0 bg-emerald-600/20 flex items-center justify-center">
                            <span className="bg-emerald-500 text-white rounded-full p-0.5">
                              <Check className="h-3.5 w-3.5" strokeWidth={3} />
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Manual custom Image URL paste option */}
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Or paste custom image link</p>
                  <input
                    id="input-profile-image-url"
                    type="url"
                    value={profileImage}
                    onChange={(e) => setProfileImage(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2 px-3 text-xs font-semibold font-mono text-gray-600 shadow-3xs focus:border-emerald-500 focus:outline-hidden"
                    placeholder="https://images.unsplash.com/your-own-avatar-link"
                  />
                </div>
              </div>

              {/* Download Standalone File pre-deploy option */}
              <div className="p-4 bg-emerald-50/15 border border-emerald-200/10 rounded-2xl flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-gray-900 tracking-tight">Test Download?</h4>
                  <p className="text-[10px] text-gray-400">Export the HTML file immediately to your browser before saving.</p>
                </div>
                <button
                  type="button"
                  onClick={handleLocalDownload}
                  className="rounded-xl border border-gray-200 hover:border-emerald-200 bg-white hover:bg-emerald-50 text-gray-600 hover:text-emerald-700 px-3 py-2 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  id="btn-wizard-download-pre"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>Download HTML</span>
                </button>
              </div>

            </div>
          )}

          {/* Bottom Controls / Stepping row */}
          <div className="flex items-center justify-between border-t border-gray-50 pt-5 mt-4">
            <button
              onClick={() => step > 1 && setStep(step - 1)}
              disabled={step === 1}
              className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-900 disabled:opacity-30 transition cursor-pointer"
              id="btn-wizard-prev-step"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
              <span>Back</span>
            </button>

            {step < 4 ? (
              <button
                onClick={() => {
                  setError(null);
                  if (step === 1 && (!title.trim() || !fullName.trim())) {
                    setError('Please specify both a Site Title and your Full Name.');
                    return;
                  }
                  if (step === 2 && skills.length === 0) {
                    setError('Inventory needs at least one Skill Tag.');
                    return;
                  }
                  setStep(step + 1);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold transition cursor-pointer"
                id="btn-wizard-next-step"
              >
                <span>Continue</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            ) : (
              <button
                onClick={handleDeploy}
                disabled={submitting}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm shadow-emerald-500/10 hover:from-emerald-700 hover:to-teal-700 transition active:scale-95 cursor-pointer"
                id="btn-wizard-deploy-final"
              >
                {submitting ? (
                  <span className="flex items-center gap-1.5">
                    <svg className="h-4 w-4 animate-spin text-white animate-pulse" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Executing...
                  </span>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                    <span>{initialSite ? 'Publish Updates Now' : 'Instantly Deploy Portfolio'}</span>
                  </>
                )}
              </button>
            )}
          </div>

        </div>

        {/* Right Side: Sticky Simulated Frame showing Dynamic Client Preview Inside Iframe */}
        <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-24">
          
          <div className="flex items-center justify-between px-3">
            <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 text-emerald-500" />
              <span>Fluid Live Compilation Iframe</span>
            </span>
            <div className="flex items-center gap-1.5 text-[9px] font-mono text-gray-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Ready for offline export</span>
            </div>
          </div>

          {/* Portfolio Sandbox Frame View */}
          <div className="rounded-3xl border border-gray-200 bg-slate-900 p-2 shadow-xl aspect-16/10 sm:aspect-11/12 overflow-hidden flex flex-col justify-between">
            {/* Upper browser control deck mockup */}
            <div className="top-deck flex items-center justify-between border-b border-gray-800 pb-2 px-3">
              <div className="flex gap-1.5 items-center">
                <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
              </div>
              <div className="flex-1 max-w-[280px] bg-gray-950 text-center font-mono text-[9px] text-gray-500 py-1.5 rounded-lg border border-gray-800/60 truncate px-4">
                portfolioly.io/preview/{theme}-template
              </div>
              <div className="h-4.5 w-4.5 text-gray-600 font-mono text-[8px] border border-gray-800 rounded flex items-center justify-center select-none bg-gray-950">
                1x
              </div>
            </div>

            {/* Sandbox iframe housing srcdoc code */}
            <div className="bg-white flex-1 relative rounded-2xl overflow-hidden mt-1 bg-slate-100">
              <iframe
                id="live-preview-iframe"
                srcDoc={srcdoc}
                className="w-full h-full border-0 bg-white"
                title="Personal website generation live preview frame"
                sandbox="allow-scripts"
              />
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-[10px] text-gray-400 text-center font-mono flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-4.5 w-4.5 text-teal-600" />
            <span>Responsive layout simulator binds changes seamlessly with keyboard latency.</span>
          </div>

        </div>

      </div>

    </div>
  );
}
