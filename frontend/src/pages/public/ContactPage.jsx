import React from 'react';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';

const ContactPage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow pt-32 pb-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title="Contact Us" subtitle="We'd love to hear from you. Send us a message and we'll respond as soon as possible." />
          
          <div className="max-w-2xl mx-auto mt-12 bg-gray-50 p-8 rounded-2xl border border-gray-200">
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="First Name" placeholder="John" />
                <Input label="Last Name" placeholder="Doe" />
              </div>
              <Input label="Email Address" type="email" placeholder="john@example.com" />
              
              <div className="w-full flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Message</label>
                <textarea 
                  rows={5}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors w-full"
                  placeholder="How can we help you?"
                ></textarea>
              </div>
              
              <Button type="button" className="w-full">Send Message</Button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;
