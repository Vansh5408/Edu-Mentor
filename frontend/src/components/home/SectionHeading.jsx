import React from 'react';
import { motion } from 'framer-motion';

const SectionHeading = ({ eyebrow, title, subtitle, centered = true }) => {
  return (
    <div className={`mb-10 ${centered ? 'text-center' : 'text-left'}`}>
      {eyebrow && (
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">
          {eyebrow}
        </span>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-3"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className={`text-base md:text-lg text-slate-600 max-w-2xl ${centered ? 'mx-auto' : ''}`}
        >
          {subtitle}
        </motion.p>
      )}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className={`h-1 bg-gradient-to-r from-indigo-600 to-violet-500 mt-4 rounded-full origin-left ${
          centered ? 'w-20 mx-auto origin-center' : 'w-20'
        }`}
      />
    </div>
  );
};

export default SectionHeading;
