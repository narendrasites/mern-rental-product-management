'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) {
      router.replace('/admin/auth/login');
    } else {
      switch (role) {
        case 'admin': router.replace('/admin/dashboard'); break;
        case 'client': router.replace('/client/dashboard'); break;
        case 'tester': router.replace('/tester/dashboard'); break;
        default: router.replace('/unauthorized');
      }
    }
  }, [router]);

  return null;
}
