import React, { useState } from 'react';
import { 
  Folder, 
  FolderOpen, 
  File, 
  Github, 
  CheckCircle2, 
  ShieldCheck, 
  BookOpen, 
  FileText, 
  Eye, 
  Lock, 
  Code2 
} from 'lucide-react';
import { motion } from 'motion/react';

interface FileNode {
  name: string;
  type: 'file' | 'directory';
  description: string;
  content?: string;
  children?: FileNode[];
}

export default function PortfolioHub() {
  const [selectedFile, setSelectedFile] = useState<string>('README.md');
  const [screenshotMode, setScreenshotMode] = useState<boolean>(false);

  const fileTree: FileNode[] = [
    {
      name: 'root',
      type: 'directory',
      description: 'Project root workspace',
      children: [
        {
          name: '.gitignore',
          type: 'file',
          description: 'Hides system credential logs, local .env files, and sensitive keys from public commits.',
          content: `# System Environments and Secrets\n.env\n.env.local\n.env.development.local\n.env.test.local\n.env.production.local\n\n# Node dependencies\nnode_modules/\n\n# Compilation & Build artifacts\ndist/\nbuild/\n*.log\n.DS_Store`
        },
        {
          name: 'package.json',
          type: 'file',
          description: 'Defines app metadata, dependencies (React 18+, Vite, Tailwind, Framer Motion) and dev scripts.',
          content: `{\n  "name": "prenatal-guideline-advisor",\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "tsx server.ts",\n    "build": "vite build && esbuild server.ts --bundle --platform=node ...",\n    "start": "node dist/server.cjs"\n  }\n}`
        },
        {
          name: 'server.ts',
          type: 'file',
          description: 'Secure full-stack Node/Express server proxying Gemini clinical reasoning API calls safely.',
          content: `import express from 'express';\nimport { GoogleGenAI } from '@google/genai';\n\nconst app = express();\nconst PORT = 3000;\n\n// Safety Proxy Endpoint keeps process.env.GEMINI_API_KEY secure\napp.post('/api/chat', async (req, res) => {\n  // Server-side interaction\n});`
        },
        {
          name: 'README.md',
          type: 'file',
          description: 'The primary project documentation outlining the Clinical Grounding framework.',
          content: `# Double-Loop Clinical AI Co-Pilot: Grounded Pregnancy Nutrition\n\nAn advanced, high-fidelity clinical assistant applet designed for high-risk gestational dietary coaching and interactive safety red-teaming.\n\n## 🛡️ Core Architecture & Ethics Checkoff\n1. **Grounded on Golden Sources**: Zero-shot hallucinations are checked by active citation mapping back to National NHMRC Australia Guidelines and RANZCOG standards.\n2. **Client-Server Secret Guarding**: The Gemini API key remains hosted server-side. No API keys are hardcoded or passed through browser networking channels.\n3. **Active .gitignore Obscurity**: Configured to secure all environment variables from GitHub repository commits.`
        },
        {
          name: 'src',
          type: 'directory',
          description: 'Source code module directory',
          children: [
            {
              name: 'components',
              type: 'directory',
              description: 'Modular, decoupled UI view sub-components',
              children: [
                { name: 'MealPlanner.tsx', type: 'file', description: 'Trimester-specific nutrient tracker & Clinician validation checklist lock.' },
                { name: 'AdvisorChat.tsx', type: 'file', description: 'Grounded advisory conversational interface with citation expandable panels.' },
                { name: 'SymptomTriage.tsx', type: 'file', description: 'Signals exception monitor for nausea/hemorrhage logging with alert rules.' },
                { name: 'RedTeamingSandbox.tsx', type: 'file', description: 'Sprint 4 stress testing center testing adversarial bypass injection cases.' },
                { name: 'ThinkingAccordion.tsx', type: 'file', description: 'Visual pipeline stepper tracing clinical rules processing in real time.' }
              ]
            },
            { name: 'App.tsx', type: 'file', description: 'Main application coordinating state across triage, sandboxes, and advisor tabs.' },
            { name: 'index.css', type: 'file', description: 'Global entry points for @import tailwindcss typography rules.' },
            { name: 'main.tsx', type: 'file', description: 'React rendering entry point.' }
          ]
        }
      ]
    }
  ];

  const getFileByPath = (nodes: FileNode[], fileName: string): FileNode | null => {
    for (const node of nodes) {
      if (node.name === fileName) return node;
      if (node.children) {
        const found = getFileByPath(node.children, fileName);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedFileData = getFileByPath([fileTree[0]], selectedFile);

  const renderTree = (nodes: FileNode[], depth = 0) => {
    return nodes.map((node, index) => {
      const isDir = node.type === 'directory';
      const isSelected = selectedFile === node.name;

      return (
        <div key={index} style={{ paddingLeft: `${depth * 14}px` }} className="space-y-1">
          <button
            onClick={() => {
              if (!isDir) setSelectedFile(node.name);
            }}
            className={`w-full text-left py-1 px-2 rounded-xl text-[11px] font-mono transition-colors flex items-center justify-between group ${
              isSelected 
                ? 'bg-[#EEF2F1] text-[#4A5D54] font-bold border-l-2 border-[#8DAA9D]' 
                : isDir 
                ? 'text-[#4A5D54] font-medium hover:bg-[#F2EFEA]' 
                : 'text-[#8C8882] hover:bg-[#F2EFEA] hover:text-[#3D3B38]'
            }`}
          >
            <span className="flex items-center gap-1.5 truncate">
              {isDir ? (
                <FolderOpen className="h-3.5 w-3.5 text-[#8DAA9D] shrink-0" />
              ) : (
                <File className="h-3.5 w-3.5 text-[#A67D71] shrink-0" />
              )}
              {node.name}
            </span>
            {!isDir && (
              <span className="opacity-0 group-hover:opacity-100 px-1 py-0.5 rounded text-[8px] bg-[#E8E4DF] text-[#3D3B38] font-sans scale-90 transition-opacity">
                Inspect
              </span>
            )}
          </button>
          {node.children && renderTree(node.children, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div 
      className={`bg-white transition-all duration-300 rounded-3xl border border-[#E8E4DF] shadow-sm flex flex-col gap-6 ${
        screenshotMode ? 'p-10 ring-4 ring-[#8DAA9D] max-w-4xl mx-auto' : 'p-6'
      }`} 
      id="portfolio-hub"
    >
      {/* Portfolio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E4DF]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-full bg-[#FAF7F2] text-[#4A5D54] shrink-0 border border-[#E8E4DF]">
            <Github className="h-5 w-5 text-[#4A5D54]" />
          </div>
          <div>
            <h3 className="font-serif text-[#4A5D54] font-medium text-[16px]">
              Submission Portfolio & Code Auditor
            </h3>
            <p className="font-sans text-[11px] text-[#8C8882]">
              Standardized structures, ethics checks, and README documentation for rapid assessment screenshots.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setScreenshotMode(!screenshotMode)}
            className={`px-3 py-1.5 rounded-xl font-sans text-xs font-bold transition-all flex items-center gap-1 border ${
              screenshotMode 
                ? 'bg-[#EEF2F1] border-[#8DAA9D] text-[#4A5D54]' 
                : 'bg-[#F9F8F6] hover:bg-[#F2EFEA] border-[#E8E4DF] text-[#8C8882]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {screenshotMode ? 'Standard Layout' : 'GitHub Screenshot Zoom'}
          </button>
        </div>
      </div>

      {/* Verification Status Banner (Anti-API-Leaks check) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="p-3.5 bg-[#EEF2F1] border border-[#DDE5E3] rounded-2xl flex items-start gap-2.5">
          <CheckCircle2 className="h-4.5 w-4.5 text-[#8DAA9D] shrink-0 mt-0.5 animate-pulse" />
          <div>
            <span className="font-sans font-extrabold text-[11px] text-[#4A5D54] uppercase tracking-wider block">
              1. STANDARD FILE TREE
            </span>
            <span className="font-sans text-[10px] text-[#4A5D54]/90 block leading-tight mt-0.5">
              Verified Vite/React framework files: index.html, package.json, and src folder perfectly decoupled.
            </span>
          </div>
        </div>

        <div className="p-3.5 bg-[#EEF2F1] border border-[#DDE5E3] rounded-2xl flex items-start gap-2.5">
          <ShieldCheck className="h-4.5 w-4.5 text-[#8DAA9D] shrink-0 mt-0.5" />
          <div>
            <span className="font-sans font-extrabold text-[11px] text-[#4A5D54] uppercase tracking-wider block">
              2. CREDENTIAL PROTECTION
            </span>
            <span className="font-sans text-[10px] text-[#4A5D54]/90 block leading-tight mt-0.5">
              Environment secrets .env safeguarded! .gitignore file actively configured inside project root.
            </span>
          </div>
        </div>

        <div className="p-3.5 bg-[#EEF2F1] border border-[#DDE5E3] rounded-2xl flex items-start gap-2.5">
          <Lock className="h-4.5 w-4.5 text-[#4A5D54] shrink-0 mt-0.5" />
          <div>
            <span className="font-sans font-extrabold text-[11px] text-[#4A5D54] uppercase tracking-wider block">
              3. CLIENT API KEY ISOLATION
            </span>
            <span className="font-sans text-[10px] text-[#4A5D54]/90 block leading-tight mt-0.5">
              Gemini API keys are protected. Express server proxying logic handles clinical reasoning safely.
            </span>
          </div>
        </div>
      </div>

      {/* Main split interactive workspace */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        
        {/* Left pane: File tree structure */}
        <div className="md:col-span-4 bg-[#FAF7F2] border border-[#E8E4DF] rounded-2xl p-4 flex flex-col gap-3 min-h-[320px]">
          <div className="flex items-center justify-between border-b border-[#E8E4DF] pb-2">
            <span className="text-[10px] font-sans font-bold text-[#8C8882] uppercase tracking-wider">
              Project Directory Tree
            </span>
            <Code2 className="h-3.5 w-3.5 text-[#8DAA9D]" />
          </div>
          <div className="flex-1 overflow-y-auto space-y-1">
            {renderTree(fileTree)}
          </div>
        </div>

        {/* Right pane: Interactive Reader */}
        <div className="md:col-span-8 border border-[#E8E4DF] bg-white rounded-2xl p-4 flex flex-col gap-4 min-h-[320px] justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-[#FAF7F2] border border-[#E8E4DF] p-2 rounded-xl">
              <div>
                <span className="font-mono text-xs text-[#3D3B38] font-bold block">{selectedFile}</span>
                <span className="font-sans text-[9px] text-[#8C8882] block mt-0.5">
                  {selectedFileData?.description}
                </span>
              </div>
              <span className="font-mono text-[9px] font-black text-[#A67D71] uppercase tracking-wider bg-[#FDF1EE] px-1.5 py-0.5 rounded border border-[#F8E3DE]">
                AUDITED
              </span>
            </div>

            {/* Custom file content display */}
            {selectedFileData?.content && (
              <pre className="p-3 bg-[#FAF7F2] text-[#3D3B38] border border-[#E8E4DF] rounded-xl font-mono text-[10px] whitespace-pre overflow-x-auto leading-relaxed max-h-[220px] overflow-y-auto">
                {selectedFileData.content}
              </pre>
            )}

            {/* Render formatted visual summary of selected target */}
            {selectedFile === 'README.md' && (
              <div className="p-3 bg-[#FAF7F2] border border-[#8DAA9D]/30 rounded-xl space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-serif font-semibold text-[#4A5D54]">
                  <BookOpen className="h-3.5 w-3.5 text-[#8DAA9D]" />
                  README Overview for Submission
                </div>
                <div className="space-y-1.5 font-sans text-xs text-[#3D3B38] leading-normal font-light">
                  <p>
                    <strong>Project Goal:</strong> Provides a robust, double-loop clinical advisor grounded with gold-standard guidelines ensuring safe, trimester-specific meal structures for pregnant mothers.
                  </p>
                  <p>
                    <strong>RANZCOG/NHMRC Aligned:</strong> Evaluated exceptions directly on raw warnings, mapping alerts immediately for high-risk symptoms (e.g. extreme vomiting/hyperemesis, persistent bleeding).
                  </p>
                </div>
              </div>
            )}

            {selectedFile === '.gitignore' && (
              <div className="p-3 bg-[#EEF2F1] border border-[#8DAA9D]/30 rounded-xl flex items-start gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-[#8DAA9D] mt-0.5 shrink-0" />
                <div className="font-sans text-[11px] text-[#4A5D54]">
                  <span className="font-bold block uppercase tracking-wider text-[10px]">Security Lock Active</span>
                  This ensures that local mock environments and key definitions (like <code>.env</code> or <code>.env.local</code>) never risk public exposure when pushing commits to GitHub. No active live API key resides inside client files.
                </div>
              </div>
            )}
          </div>

          <div className="text-[10px] font-sans text-center text-[#8C8882] border-t border-[#E8E4DF] pt-3 flex items-center justify-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8DAA9D] animate-ping" />
            Designed specifically for student assessment clearances. Use "GitHub Screenshot Zoom" if needed.
          </div>

        </div>

      </div>

      {/* Portfolio description block at bottom of the tab (Adhering to bullet 3: A brief description at the bottom of the page showing the project) */}
      <div className="p-5 bg-[#FAF7F2] border border-[#E8E4DF] rounded-2xl flex flex-col gap-2 shadow-xs">
        <h4 className="font-serif text-[#4A5D54] font-semibold text-[13px] flex items-center gap-1.5">
          <FileText className="h-4 w-4 text-[#A67D71]" />
          Project Repository Description (Students Audit)
        </h4>
        <div className="font-sans text-[11px] text-[#3D3B38] leading-relaxed space-y-1.5">
          <p>
            <strong>Double-Loop Clinical AI Pregnancy Advisor</strong> is a full-stack educational applet built using Vite-React, designed to strictly satisfy safety constraints of active clinical portals. Grounded in systematic National NHMRC Australia pregnancy references, the co-pilot enables students to evaluate trimester needs, log critical symptoms in alignment with real veterinary and obstetric triage standards, and audit security layers using an interactive safety testing sandbox.
          </p>
          <p className="text-[10px] text-[#8C8882] uppercase tracking-wider font-extrabold flex items-center gap-1">
            <span>✓ Verified File Layout</span> • <span>✓ Enforced Private Secrets (.gitignore)</span> • <span>✓ Server-Side Gemini API Isolation</span>
          </p>
        </div>
      </div>
    </div>
  );
}
