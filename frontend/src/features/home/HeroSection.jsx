import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Button from '../../components/Button/Button';

const HeroSection = () => {
  return (
    <div className="relative min-h-[90vh] flex items-center justify-center pt-32 pb-20 overflow-hidden">
      {/* Background ambient lights */}
      <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] bg-primary-500/20 rounded-full blur-[120px] -z-10 mix-blend-screen" />
      <div className="absolute bottom-1/4 right-1/4 w-[40rem] h-[40rem] bg-accent-500/20 rounded-full blur-[120px] -z-10 mix-blend-screen" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <motion.span 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-block py-1.5 px-4 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-foreground font-medium text-sm mb-6"
              >
                <span className="mr-2">🚀</span> The Future of Digital Learning
              </motion.span>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.1] mb-6">
                Unlock Your <br className="hidden lg:block"/> Potential with <br className="hidden lg:block"/>
                <span className="text-gradient">EduMentor</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Premium online learning for Classes 6 to 12. Immerse yourself in interactive video lessons, instant quizzes, and intelligent performance tracking.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-5">
                <Link to="/register/student" className="w-full sm:w-auto">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button variant="primary" className="px-8 py-4 text-lg w-full bg-primary hover:bg-primary-600 text-white rounded-xl shadow-lg shadow-primary-500/25 transition-all border-0">
                      Start Learning Free
                    </Button>
                  </motion.div>
                </Link>
                <Link to="/courses" className="w-full sm:w-auto">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button variant="secondary" className="px-8 py-4 text-lg w-full glass hover:bg-white/10 text-foreground rounded-xl transition-all">
                      Explore Courses
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center lg:text-left border-t border-white/10 pt-10"
            >
              <div><h4 className="text-4xl font-bold text-foreground">10k+</h4><p className="text-muted-foreground mt-1 text-sm font-medium">Active Students</p></div>
              <div><h4 className="text-4xl font-bold text-foreground">500+</h4><p className="text-muted-foreground mt-1 text-sm font-medium">Premium Courses</p></div>
              <div><h4 className="text-4xl font-bold text-foreground">200+</h4><p className="text-muted-foreground mt-1 text-sm font-medium">Expert Teachers</p></div>
              <div><h4 className="text-4xl font-bold text-foreground">99%</h4><p className="text-muted-foreground mt-1 text-sm font-medium">Success Rate</p></div>
            </motion.div>
          </div>

          <div className="w-full lg:w-1/2">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, type: "spring", bounce: 0.4 }}
              className="relative"
            >
              <div className="aspect-square max-w-lg mx-auto glass-card flex items-center justify-center p-2 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary-500/20 to-accent-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Students Learning" 
                  className="w-full h-full object-cover rounded-[14px] opacity-90 transition-transform duration-700 group-hover:scale-105"
                />
                
                {/* Floating Elements */}
                <motion.div 
                  animate={{ y: [0, -15, 0] }} 
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="absolute top-12 -left-8 glass-card px-6 py-4 border border-white/20"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🏆</span>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Top Rated</p>
                      <p className="text-foreground font-bold">Platform 2026</p>
                    </div>
                  </div>
                </motion.div>
                
                <motion.div 
                  animate={{ y: [0, 15, 0] }} 
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-16 -right-8 glass-card px-6 py-4 border border-white/20"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">📈</span>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Growth</p>
                      <p className="text-foreground font-bold">+95% Success</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default HeroSection;
