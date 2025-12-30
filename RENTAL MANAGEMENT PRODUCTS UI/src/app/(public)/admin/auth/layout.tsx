import PublicGuard from '@/lib/guards/PublicGuard';

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <PublicGuard>
      {children}
    </PublicGuard>
  );
}
