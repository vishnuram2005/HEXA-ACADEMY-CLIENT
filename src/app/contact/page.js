'use client';

import LandingNavbar from '@/components/ui/LandingNavbar';
import Footer from '@/components/ui/Footer';
import { useState } from 'react';

export default function ContactPage() {
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const message = formData.get('message');

        const mailtoLink = `mailto:supporthexaacademy@gmail.com?subject=Inquiry from ${name}&body=From: ${name} (${email})%0D%0A%0D%0AMessage:%0D%0A${message}`;
        window.location.href = mailtoLink;

        setSubmitted(true);
    };

    return (
        <div className="min-h-screen flex flex-col">
            <LandingNavbar />

            <main className="flex-1 px-6 py-20 max-w-7xl mx-auto w-full">
                <div className="grid lg:grid-cols-2 gap-16 items-start">
                    {/* Contact Info */}
                    <div className="animate-fade-in">
                        <div className="badge-level mb-6 py-1.5 px-4 inline-flex">📬 Get in Touch</div>
                        <h1 className="text-5xl md:text-6xl font-black mb-8 leading-tight">
                            We're here to <span className="text-gradient">help</span>
                        </h1>
                        <p className="text-xl text-dark-300 mb-10 leading-relaxed max-w-lg">
                            Have questions about HexaAcademy? Need technical support?
                            Our team is ready to assist you in your learning journey.
                        </p>

                        <div className="space-y-8">
                            <div className="flex items-center gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-primary-500/20 flex items-center justify-center text-2xl">📧</div>
                                <div>
                                    <p className="text-dark-400 text-xs font-bold uppercase tracking-wider">Email Us</p>
                                    <p className="text-lg font-semibold">supporthexaacademy@gmail.com</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-accent-500/20 flex items-center justify-center text-2xl">⏰</div>
                                <div>
                                    <p className="text-dark-400 text-xs font-bold uppercase tracking-wider">Support Hours</p>
                                    <p className="text-lg font-semibold">Mon – Fri, 9am – 6pm EST</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 to-accent-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>

                        <div className="glass-card relative p-10">
                            {submitted ? (
                                <div className="text-center py-12 animate-fade-in">
                                    <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center text-4xl mx-auto mb-6">✅</div>
                                    <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
                                    <p className="text-dark-400">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                                    <button
                                        onClick={() => setSubmitted(false)}
                                        className="mt-8 text-primary-400 font-bold hover:underline"
                                    >
                                        Send another message
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <h2 className="text-3xl font-bold mb-6">Inquiry Form</h2>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-dark-400 uppercase tracking-widest ml-1">Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            className="w-full bg-dark-800/50 border border-dark-600 rounded-xl px-5 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                                            placeholder="Jane Doe"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-dark-400 uppercase tracking-widest ml-1">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            className="w-full bg-dark-800/50 border border-dark-600 rounded-xl px-5 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                                            placeholder="jane@example.com"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-dark-400 uppercase tracking-widest ml-1">Message</label>
                                        <textarea
                                            name="message"
                                            required
                                            rows={4}
                                            className="w-full bg-dark-800/50 border border-dark-600 rounded-xl px-5 py-3 focus:outline-none focus:border-primary-500 transition-colors resize-none"
                                            placeholder="How can we help you?"
                                        ></textarea>
                                    </div>

                                    <button type="submit" className="btn-primary w-full py-4 text-lg font-black shadow-xl shadow-primary-500/20">
                                        Send Message 🚀
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
