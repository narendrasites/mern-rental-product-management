'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, getRole } from '@/lib/auth';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRole: 'admin' | 'client' | 'tester';
}

export default function RoleGuard({ children, allowedRole }: RoleGuardProps) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const token = getToken();
    const role = getRole();

    if (!token || !role) {
      router.replace(`/${allowedRole}/auth/login`);
      return;
    }

    if (role !== allowedRole) {
      router.replace(`/${role}/dashboard`);
      return;
    }

    setAuthorized(true);
  }, [allowedRole, router]);

  if (!authorized) return null;

  return <>{children}</>;
}
