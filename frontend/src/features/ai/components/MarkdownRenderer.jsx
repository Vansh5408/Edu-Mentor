import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MarkdownRenderer = ({ content }) => {
  return (
    <div className="prose prose-sm md:prose-base max-w-none prose-blue">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children }) {
            const codeChild = React.Children.toArray(children).find(React.isValidElement);
            const codeClass = codeChild?.props?.className || '';
            const match = /language-(\w+)/.exec(codeClass);
            return (
              <div className="bg-slate-900 rounded-lg overflow-hidden my-4">
                <div className="bg-slate-800 px-4 py-1 text-xs text-slate-400 font-mono flex justify-between">
                  <span>{match?.[1] || 'code'}</span>
                </div>
                <pre className="p-4 overflow-x-auto text-slate-50 text-sm m-0 bg-transparent [&_code]:bg-transparent [&_code]:text-slate-50 [&_code]:p-0 [&_code]:rounded-none">
                  {children}
                </pre>
              </div>
            );
          },
          code({ className, children, ...props }) {
            const isBlock = /language-\w+/.test(className || '') || String(children).includes('\n');
            if (isBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono text-sm" {...props}>
                {children}
              </code>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
