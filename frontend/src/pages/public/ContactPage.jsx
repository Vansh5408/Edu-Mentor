import React, { useState } from 'react';
import { FiCheckCircle, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';

const ContactPage = () => {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-32 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Get in Touch"
            title="Contact EduMentor"
            subtitle="Questions about CBSE/ICSE batches, teacher onboarding, or technical support? Write to us."
          />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-10">
            <div className="lg:col-span-2 space-y-4">
              {[
                { icon: <FiMail />, label: 'Email Support', value: 'support@edumentor.in' },
                { icon: <FiPhone />, label: 'Helpline', value: '+91 800-123-4567' },
                { icon: <FiMapPin />, label: 'Office', value: 'Bengaluru, Karnataka, India' },
              ].map((item) => (
                <div key={item.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{item.label}</p>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-3 bg-white p-7 sm:p-9 rounded-3xl border border-slate-200 shadow-sm">
              {submitted ? (
                <div className="text-center py-10">
                  <FiCheckCircle className="text-5xl text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Message Received</h3>
                  <p className="text-slate-600 text-sm mb-6 max-w-md mx-auto">
                    Thanks, {form.firstName}! Your inquiry has been noted for our support team at{' '}
                    <span className="font-semibold">support@edumentor.in</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({ firstName: '', lastName: '', email: '', message: '' });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="space-y-5" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Input
                      label="First Name"
                      placeholder="Aarav"
                      value={form.firstName}
                      onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                    />
                    <Input
                      label="Last Name"
                      placeholder="Sharma"
                      value={form.lastName}
                      onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                    />
                  </div>
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="aarav@example.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                  <div className="w-full flex flex-col gap-1">
                    <label className="text-sm font-medium text-slate-700">Message</label>
                    <textarea
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      className="px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors w-full"
                      placeholder="How can we help you?"
                    />
                  </div>
                  {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
                  <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 py-3 rounded-xl">
                    Send Message
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;
