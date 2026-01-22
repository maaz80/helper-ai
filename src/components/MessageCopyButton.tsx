'use client'

import { useState } from "react";
import { Copy, Check } from 'lucide-react';
export default function MessageCopyButton({ content }: { content: string }) {
     const [copied, setCopied] = useState(false);

     const handleCopy = () => {
          navigator.clipboard.writeText(content);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
     };

     return (
          <button
               onClick={handleCopy}
               className="p-1 hover:bg-white/10  cursor-pointer rounded transition-colors text-zinc-500 hover:text-zinc-300"
               title="Copy message"
          >
               {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
          </button>
     );
};