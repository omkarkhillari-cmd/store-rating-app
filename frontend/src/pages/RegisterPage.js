import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const pwRe = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60)
      e.name = 'Name must be 20–60 characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || !pwRe.test(form.password))
      e.password = 'Password: 8–16 chars, 1 uppercase, 1 special character';
    if (form.address && form.address.length > 400) e.address = 'Address max 400 chars';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate('/stores');
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => ({ value: form[field], onChange: e => { setForm({ ...form, [field]: e.target.value }); setErrors({ ...errors, [field]: '' }); } });

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join the platform to rate stores</p>
        <form onSubmit={handleSubmit}>
          {[
            { label: 'Full Name', field: 'name', type: 'text', hint: '20–60 characters' },
            { label: 'Email', field: 'email', type: 'email', hint: '' },
            { label: 'Password', field: 'password', type: 'password', hint: '8–16 chars, uppercase & special char' },
            { label: 'Address', field: 'address', type: 'text', hint: 'Optional, max 400 chars' },
          ].map(({ label, field, type, hint }) => (
            <div className="form-group" key={field}>
              <label className="form-label">{label}{hint && <span style={{ color: 'var(--text2)', fontWeight: 400 }}> — {hint}</span>}</label>
              <input className="form-control" type={type} {...f(field)} />
              {errors[field] && <div className="form-error">{errors[field]}</div>}
            </div>
          ))}
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
      </div>
    </div>
  );
}
