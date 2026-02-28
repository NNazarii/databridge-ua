import type { Metadata } from 'next';
import LoginForm from './_form';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your DataBridge UA account to access compliance reports and verification tools.',
};

export default function LoginPage() {
  return <LoginForm />;
}
