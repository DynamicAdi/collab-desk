'use client';
import { useSearchParams } from 'next/navigation';
import { ApiForm } from './Form';
import { ArrowRight } from 'lucide-react';

export function LoginForm() {
  const next = useSearchParams().get('next') || '';
  return (
    <ApiForm url="/api/auth/login" className="auth-form" reset={false} extra={{ next }}>
      <label className="f">Work email<input type="email" name="email" required autoComplete="email" autoFocus placeholder="name@company.com" /></label>
      <label className="f">Password<input type="password" name="password" required autoComplete="current-password" placeholder="Enter your password" /></label>
      <button className="btn p w">Sign in <ArrowRight size={17} /></button>
    </ApiForm>
  );
}
