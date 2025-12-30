// lib/guards/PublicGuard.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface PublicGuardProps {
  children: React.ReactNode;
}

export default function PublicGuard({ children }: PublicGuardProps) {
  const router = useRouter();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (token && role) {
      router.replace(`/${role}/dashboard`);
    } else {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  return <>{children}</>;
}
