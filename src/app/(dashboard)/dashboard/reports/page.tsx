import { redirect } from 'next/navigation';

// Reports are shown directly on the main dashboard page.
export default function ReportsPage() {
  redirect('/dashboard');
}
