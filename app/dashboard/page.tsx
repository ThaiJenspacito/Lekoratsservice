import React from 'react';
import { AuthorDashboard } from '@/components/AuthorDashboard';
import { FirebaseErrorBoundary } from '@/components/FirebaseErrorBoundary';

export default function DashboardPage() {
  return (
    <FirebaseErrorBoundary>
      <AuthorDashboard />
    </FirebaseErrorBoundary>
  );
}
