import { redirect } from 'next/navigation';

// The teacher dashboard (who passed certification) now lives at /guide.
export default function AdminPage() {
  redirect('/guide');
}
