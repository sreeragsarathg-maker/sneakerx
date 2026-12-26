import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { showToast } from '../../store/slices/uiSlice.js';

export default function ContactSection() {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
    dispatch(showToast('Message received — we reply within one business day'));
  };

  return (
    <section id="contact" className="border-b border-light-outline-variant">
      <div className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-section-sm sm:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface uppercase">
              LET&apos;S TALK SNEAKERS.
            </h2>
            <p className="font-body text-title-md text-light-on-surface">
              We&apos;re just a step away.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm max-w-prose">
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Have a question about your order, need help finding your perfect fit, or simply want to know more about our collections? We&apos;re here to help. Reach out to us and let&apos;s make your SneakerX experience exceptional.
            </p>
            <p className="font-label text-label-md text-light-primary uppercase font-bold">
              YOUR STYLE MATTERS. SO DOES YOUR EXPERIENCE.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-light-surface-container-low border border-light-outline-variant rounded-none p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface uppercase">
                Name
              </span>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline px-gutter-md py-gutter-sm rounded-none font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface uppercase">
                Email
              </span>
              <input
                id="contact-email"
                type="email"
                required
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline px-gutter-md py-gutter-sm rounded-none font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface uppercase">
              Message
            </span>
            <textarea
              id="contact-message"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline px-gutter-md py-gutter-sm rounded-none font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
            {sent && (
              <p className="font-label text-label-md text-light-primary">
                Message received — we reply within one business day.
              </p>
            )}
            <button
              type="submit"
              className="w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md rounded-none border border-light-primary font-body text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>Send Message</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
