import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MarkdownRenderer = ({ content }) => {
  return (
    <div className="prose prose-sm md:prose-base max-w-none prose-blue">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          code({node, inline, className, children, ...props}) {
            const match = /language-(\w+)/.exec(className || '')
            return !inline ? (
              <div className="bg-slate-900 rounded-lg overflow-hidden my-4">
                <div className="bg-slate-800 px-4 py-1 text-xs text-slate-400 font-mono flex justify-between">
                  <span>{match?.[1] || 'code'}</span>
                </div>
                <pre className="p-4 overflow-x-auto text-slate-50 text-sm">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            ) : (
              <code className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono text-sm" {...props}>
                {children}
              </code>
            )
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
