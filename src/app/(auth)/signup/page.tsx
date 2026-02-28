import type { Metadata } from 'next';
import SignupForm from './_form';

export const metadata: Metadata = {
  title: 'Create Account',
  description:
    'Create your DataBridge UA account and start verifying Ukrainian companies with instant compliance reports.',
};

export default function SignupPage() {
  return <SignupForm />;
}
