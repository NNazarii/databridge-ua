import type { Metadata } from 'next';
import DashboardContent from './_content';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'View your compliance reports, usage statistics, and subscription details.',
};

export default function DashboardPage() {
  return <DashboardContent />;
}
