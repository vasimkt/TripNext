import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    inquiryType: 'General Support',
    message: '',
  });
  const [sentMsg, setSentMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.submitContact(form);
      setSentMsg(res.message);
      setForm({ name: '', email: '', subject: '', inquiryType: 'General Support', message: '' });
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="container section-block">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--brand-navy)' }}>Contact TripNext</h1>
        <p className="section-sub">
          Questions about custom itineraries, accessibility support, or onboarding your travel agency? Reach out anytime.
        </p>
      </div>

      <div className="grid-2">
        <form className="surface-card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem' }}>Send a Message</h2>
          {sentMsg && (
            <div className="alert-banner success">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{sentMsg}</span>
            </div>
          )}
          {errorMsg && <div className="alert-banner danger">{errorMsg}</div>}

          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="c-name">Your Name</label>
              <input
                id="c-name"
                className="form-input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="c-email">Email Address</label>
              <input
                id="c-email"
                type="email"
                className="form-input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="c-type">Inquiry Type</label>
              <select
                id="c-type"
                className="form-select"
                value={form.inquiryType}
                onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
              >
                <option value="General Support">General Support</option>
                <option value="Travel Agency Partnership">Travel Agency Partnership</option>
                <option value="Custom Package Request">Custom Package Request</option>
                <option value="Feedback">Feedback</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="c-subject">Subject</label>
              <input
                id="c-subject"
                className="form-input"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="c-message">Message</label>
            <textarea
              id="c-message"
              rows={4}
              className="form-textarea"
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>

          <button type="submit" className="btn-pill btn-primary">
            <Send size={15} aria-hidden="true" />
            <span>Submit Inquiry</span>
          </button>
        </form>

        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <h2 style={{ fontSize: '1.2rem' }}>Concierge & Partner Desk</h2>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Mail size={20} color="var(--brand-ocean)" aria-hidden="true" />
            <div>
              <strong>Email Support</strong>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>concierge@tripnext.com</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Phone size={20} color="var(--brand-ocean)" aria-hidden="true" />
            <div>
              <strong>24/7 Traveller Hotline</strong>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>+1 (800) 555-TRIP</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <MapPin size={20} color="var(--brand-ocean)" aria-hidden="true" />
            <div>
              <strong>Global Headquarters</strong>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>500 Harbor Plaza, Suite 400, San Francisco, CA</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
