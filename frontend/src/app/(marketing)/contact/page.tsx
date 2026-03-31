"use client";

import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Input } from "@/components/ui/Input";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background-light py-20 px-4 md:px-6">
      <div className="max-w-[1200px] mx-auto grid lg:grid-cols-2 gap-16">
        
        {/* Contact Info */}
        <div className="animate-slide-up">
          <h1 className="text-5xl font-extrabold text-primary-dark mb-6">Get in Touch</h1>
          <p className="text-xl text-text-secondary mb-12">
            Ready to upgrade your school's infrastructure? Contact our sales team for a personalized demo of the Enterprise SIS.
          </p>

          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 p-4 rounded-full text-primary">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text-primary">Headquarters</h3>
                <p className="text-text-secondary mt-1">123 Education Blvd, Tech District<br/>San Francisco, CA 94105</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 p-4 rounded-full text-primary">
                <Phone size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text-primary">Phone</h3>
                <p className="text-text-secondary mt-1">+1 (800) 555-0199</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 p-4 rounded-full text-primary">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text-primary">Email</h3>
                <p className="text-text-secondary mt-1">enterprise@schoolsis.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-2xl shadow-xl border border-border/50 p-8 md:p-10 animate-fade-in lg:mt-0 mt-8">
          {submitted ? (
             <div className="h-full flex flex-col items-center justify-center text-center py-10">
               <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                 ✓
               </div>
               <h3 className="text-3xl font-bold text-text-primary mb-4">Message Sent!</h3>
               <p className="text-text-secondary">Our sales team will get back to you within 24 hours.</p>
             </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="text-2xl font-bold text-text-primary mb-6">Request a Demo</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <Input label="First Name" required placeholder="John" />
                <Input label="Last Name" required placeholder="Doe" />
              </div>
              <Input label="Work Email" type="email" required placeholder="john@school.edu" />
              <div className="flex flex-col space-y-1.5">
                <label className="text-sm font-semibold text-text-primary">Institution Size</label>
                <select className="input-field" required>
                  <option value="">Select size...</option>
                  <option value="1-500">1 - 500 Students</option>
                  <option value="501-2000">501 - 2,000 Students</option>
                  <option value="2000+">2,000+ Students</option>
                </select>
              </div>
              <div className="flex flex-col space-y-1.5">
                <label className="text-sm font-semibold text-text-primary">Message</label>
                <textarea 
                  className="border border-border rounded-input px-3.5 py-2.5 bg-white transition-all focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder-text-muted resize-none h-32" 
                  placeholder="Tell us about your needs..."
                  required
                ></textarea>
              </div>
              <button className="btn-primary w-full shadow-lg" type="submit">Send Message</button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
