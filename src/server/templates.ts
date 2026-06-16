export interface SiteData {
  title: string;
  theme: string;
  fullName: string;
  jobTitle: string;
  bio: string;
  skills: string[];
  projects: Array<{ title: string; description: string }>;
  profileImage: string;
  username?: string;
  siteId?: string;
}

export function renderHTMLTemplate(data: SiteData): string {
  const { title, theme, fullName, jobTitle, bio, skills, projects, profileImage } = data;

  // Let's escape strings cleanly to ensure HTML rendering is robust
  const escapedFullName = escapeHtml(fullName || 'Your Name');
  const escapedJobTitle = escapeHtml(jobTitle || 'Web Professional');
  const escapedBio = escapeHtml(bio || 'Welcome to my portfolio website.');
  const escapedTitle = escapeHtml(title || `${fullName}'s Website`);
  const escapedProfileImage = profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80';

  // Choose the theme properties.
  // We'll embed standard tailwind and custom design styling directly in the generated HTML
  let themeStyles = '';
  let themeMarkup = '';

  if (theme === 'tech') {
    // Cyber / Tech Dark theme
    themeStyles = `
      body {
        background-color: #0d0e12;
        color: #e2e8f0;
        font-family: 'JetBrains Mono', 'Fira Code', monospace;
      }
      .cyber-border {
        border: 1px solid #10b981;
        box-shadow: 0 0 10px rgba(16, 185, 129, 0.15);
      }
      .cyber-glow-bg {
        background: linear-gradient(135deg, #111827 0%, #030712 100%);
      }
      .cyber-text {
        color: #10b981;
        text-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
      }
      .tag {
        background-color: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: #10b981;
      }
    `;
    themeMarkup = `
      <div class="min-h-screen flex flex-col justify-between p-6 sm:p-12 cyber-glow-bg">
        <header class="max-w-4xl w-full mx-auto flex flex-col md:flex-row items-center gap-8 py-8 border-b border-emerald-900/40">
          <img src="${escapedProfileImage}" alt="${escapedFullName}" class="w-32 h-32 rounded-none object-cover cyber-border" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'" />
          <div class="text-center md:text-left flex-1">
            <div class="inline-block px-3 py-1 text-xs tag mb-3 font-mono">SYSTEM_STATUS_ONLINE</div>
            <h1 class="text-4xl md:text-5xl font-extrabold tracking-tight font-mono text-white mb-2">${escapedFullName}</h1>
            <p class="text-xl cyber-text font-semibold mb-4">${escapedJobTitle}</p>
          </div>
        </header>

        <main class="max-w-4xl w-full mx-auto py-12 flex-1">
          <section class="mb-16">
            <h2 class="text-xs uppercase tracking-widest text-[#10b981] font-bold mb-4 font-mono">// Biography_</h2>
            <div class="bg-gray-950/60 p-6 rounded-none border border-gray-800/80 hover:border-emerald-500/40 transition duration-300">
              <p class="text-gray-300 leading-relaxed text-sm">${escapedBio.replace(/\n/g, '<br />')}</p>
            </div>
          </section>

          <section class="mb-16">
            <h2 class="text-xs uppercase tracking-widest text-[#10b981] font-bold mb-4 font-mono">// Skill_Inventory_</h2>
            <div class="flex flex-wrap gap-2.5">
              ${skills.map(s => `<span class="px-3 py-1.5 text-xs font-mono tag tracking-wider">${escapeHtml(s)}</span>`).join('')}
              ${skills.length === 0 ? '<p class="text-gray-500 text-xs">// No skills inputted</p>' : ''}
            </div>
          </section>

          <section class="mb-16">
            <h2 class="text-xs uppercase tracking-widest text-[#10b981] font-bold mb-6 font-mono">// Active_Deployment_Projects_</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              ${projects.map((p, idx) => `
                <div class="bg-gray-950/80 border border-gray-800/80 p-6 hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div class="text-xs text-gray-500 mb-2 font-mono">DEPL_0${idx+1}</div>
                    <h3 class="text-lg font-bold text-white mb-2 font-mono hover:text-emerald-400 transition">${escapeHtml(p.title)}</h3>
                    <p class="text-gray-400 text-sm leading-relaxed">${escapeHtml(p.description).replace(/\n/g, '<br />')}</p>
                  </div>
                  <div class="mt-4 pt-4 border-t border-gray-900 flex items-center justify-between text-xs font-mono">
                    <span class="text-emerald-500">READY</span>
                    <span class="text-gray-600">v1.0.0</span>
                  </div>
                </div>
              `).join('')}
              ${projects.length === 0 ? '<p class="text-gray-500 text-xs col-span-2">// No projects listed</p>' : ''}
            </div>
          </section>
        </main>

        <footer class="max-w-4xl w-full mx-auto py-8 border-t border-emerald-900/20 text-center font-mono text-xs text-gray-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© ${new Date().getFullYear()} ${escapedFullName}. Generated with micro-SaaS deployment stack.</p>
          <p class="text-emerald-800 text-xs">PORT://ACTIVE</p>
        </footer>
      </div>
    `;
  } else if (theme === 'warm') {
    // Warm / Serif / Elegant editorial theme
    themeStyles = `
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..700;1,400..700&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
      body {
        background-color: #fcfaf6;
        color: #2b2927;
        font-family: 'Plus Jakarta Sans', sans-serif;
      }
      h1, h2, h3, .serif-font {
        font-family: 'Playfair Display', Georgia, serif;
      }
      .warm-accent {
        color: #b45309;
      }
      .warm-bg {
        background-color: #f7f3eb;
      }
      .tag {
        background-color: #eae3d5;
        color: #6b5c43;
      }
    `;
    themeMarkup = `
      <div class="min-h-screen flex flex-col justify-between px-6 sm:px-16 py-12 md:py-20">
        <header class="max-w-3xl w-full mx-auto text-center mb-16">
          <div class="relative inline-block mb-8">
            <img src="${escapedProfileImage}" alt="${escapedFullName}" class="w-36 h-36 rounded-full object-cover border-4 border-[#eae3d5] mx-auto shadow-sm" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'" />
          </div>
          <h1 class="text-4xl md:text-6xl font-light italic text-[#2b2927] tracking-tight mb-4">${escapedFullName}</h1>
          <p class="text-lg md:text-xl font-light tracking-wide text-amber-900/80 max-w-lg mx-auto border-b border-amber-200/40 pb-6">${escapedJobTitle}</p>
        </header>

        <main class="max-w-3xl w-full mx-auto flex-1">
          <section class="mb-20">
            <h2 class="text-2xl font-normal text-amber-950 mb-6 italic text-center">About Me</h2>
            <div class="text-center max-w-xl mx-auto">
              <p class="text-[#4e4a46] leading-relaxed text-base italic">“${escapedBio}”</p>
            </div>
          </section>

          <section class="mb-20">
            <h2 class="text-xl uppercase tracking-wider text-amber-950 font-normal mb-8 text-center text-xs">Expertise & Cultivated Skills</h2>
            <div class="flex flex-wrap justify-center gap-3 max-w-xl mx-auto">
              ${skills.map(s => `<span class="px-4 py-2 text-xs rounded-full tag tracking-wide font-medium">${escapeHtml(s)}</span>`).join('')}
              ${skills.length === 0 ? '<p class="text-gray-400 text-xs italic">No skills added yet.</p>' : ''}
            </div>
          </section>

          <section class="mb-16">
            <h2 class="text-2xl font-normal text-amber-950 mb-10 italic text-center">Selected Works</h2>
            <div class="space-y-12">
              ${projects.map((p, idx) => `
                <div class="warm-bg hover:bg-amber-100/40 transition duration-300 p-8 rounded-2xl border border-[#ebdcc7]/60">
                  <div class="flex items-baseline justify-between mb-3 border-b border-amber-900/10 pb-2">
                    <h3 class="text-xl font-semibold text-amber-950">${escapeHtml(p.title)}</h3>
                    <span class="text-xs italic text-amber-800">Project ${idx+1}</span>
                  </div>
                  <p class="text-[#5c5650] text-sm leading-relaxed">${escapeHtml(p.description).replace(/\n/g, '<br />')}</p>
                </div>
              `).join('')}
              ${projects.length === 0 ? '<p class="text-gray-400 text-sm text-center italic">No projects listed yet.</p>' : ''}
            </div>
          </section>
        </main>

        <footer class="max-w-3xl w-full mx-auto pt-12 border-t border-[#eae3d5] text-center text-xs text-amber-800/60 italic">
          <p>© ${new Date().getFullYear()} ${escapedFullName}. All Rights Reserved.</p>
        </footer>
      </div>
    `;
  } else {
    // Minimalist Swiss Professional theme (Default)
    themeStyles = `
      body {
        background-color: #ffffff;
        color: #111827;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      .tag {
        background-color: #f3f4f6;
        color: #374151;
      }
    `;
    themeMarkup = `
      <div class="min-h-screen flex flex-col justify-between max-w-5xl mx-auto px-6 sm:px-12 py-12 md:py-24">
        <header class="flex flex-col md:flex-row items-start justify-between gap-8 border-b border-gray-100 pb-12 mb-16">
          <div class="flex-1">
            <h1 class="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 mb-3">${escapedFullName}</h1>
            <p class="text-xl text-gray-600 font-medium mb-4">${escapedJobTitle}</p>
          </div>
          <img src="${escapedProfileImage}" alt="${escapedFullName}" class="w-28 h-28 object-cover rounded-xl border border-gray-200 shadow-sm" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'" />
        </header>

        <main class="flex-1 grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-20">
          <div class="md:col-span-1 space-y-12">
            <section>
              <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Focus Areas</h2>
              <div class="flex flex-wrap gap-2">
                ${skills.map(s => `<span class="px-2.5 py-1 text-xs rounded-md tag font-medium">${escapeHtml(s)}</span>`).join('')}
                ${skills.length === 0 ? '<p class="text-gray-400 text-xs italic">No focus areas added</p>' : ''}
              </div>
            </section>
            
            <section>
              <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Contact</h2>
              <p class="text-xs text-gray-500 leading-relaxed">Website hosted instantly on our customized micro-cloud SaaS platform.</p>
            </section>
          </div>

          <div class="md:col-span-2 space-y-16">
            <section>
              <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Profile</h2>
              <p class="text-gray-700 leading-relaxed text-base sm:text-lg">${escapedBio.replace(/\n/g, '<br />')}</p>
            </section>

            <section>
              <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Selected Works & Projects</h2>
              <div class="space-y-10">
                ${projects.map(p => `
                  <div class="group">
                    <h3 class="text-lg font-semibold text-gray-950 mb-2 group-hover:text-amber-600 transition duration-150">${escapeHtml(p.title)}</h3>
                    <p class="text-gray-600 text-sm leading-relaxed">${escapeHtml(p.description).replace(/\n/g, '<br />')}</p>
                  </div>
                `).join('')}
                ${projects.length === 0 ? '<p class="text-gray-400 text-xs italic">No projects listed</p>' : ''}
              </div>
            </section>
          </div>
        </main>

        <footer class="mt-20 pt-8 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-400 gap-4">
          <p>© ${new Date().getFullYear()} ${escapedFullName}. Professional Resume and Portfolio Site.</p>
          <a href="/" target="_blank" class="hover:text-gray-600 transition font-medium">Create Your Own Website →</a>
        </footer>
      </div>
    `;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapedTitle}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    ${themeStyles}
    /* Simple smooth transition presets */
    * {
      transition-property: background-color, border-color, text-color, fill, stroke;
      transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
      transition-duration: 150ms;
    }
  </style>
</head>
<body>
  ${themeMarkup}
</body>
</html>`;
}

// Simple helper to safely escape strings for output HTML
function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
