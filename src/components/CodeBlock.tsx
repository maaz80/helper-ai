'use client'

import { useState } from "react";
import { Copy, Check, Terminal } from 'lucide-react'
export default function CodeBlock({ children, language }: { children: any, language?: string }) {
     const [copied, setCopied] = useState(false);

     const handleCopy = () => {
          const text = String(children).replace(/\n$/, '');
          navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
     };

     return (
          <div className="my-6 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl">
               <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900/50 border-b border-zinc-800 text-[11px] font-mono text-zinc-400">
                    <div className="flex items-center gap-2">
                         <Terminal size={14} className="text-blue-500" />
                         <span className="uppercase tracking-widest">{language || 'code'}</span>
                    </div>
                    <button
                         onClick={handleCopy}
                         className="flex items-center cursor-pointer gap-1.5 hover:text-zinc-100 transition-all active:scale-95"
                    >
                         {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                         {copied ? 'Copied!' : 'Copy'}
                    </button>
               </div>

               <div className="p-4 overflow-x-auto scrollbar-thin scrollbar-thumb-zinc-700 hide-scrollbar">
                    <pre className="text-zinc-300 text-sm font-mono leading-relaxed">
                         <code>{children}</code>
                    </pre>
               </div>
          </div>
     );
};