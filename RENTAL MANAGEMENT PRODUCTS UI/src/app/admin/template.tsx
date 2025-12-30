// /app/admin/template.tsx
'use client'
import RoleGuard from '@/lib/guards/RoleGuard';

export default function AdminTemplate({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRole="admin">
      {children}
    </RoleGuard>
  );
}