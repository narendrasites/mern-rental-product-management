'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Fragment } from 'react';
import { AiFillHome } from 'react-icons/ai';

const labelMap: Record<string, string> = {
  dashboard: 'Dashboard',
  auth: 'Authentication',
  login: 'Login',
  profile: 'Profile',
  settings: 'Settings',
  users: 'Users',
  account: 'Account',
};

function formatSegment(segment: string): string {
  return labelMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
}

export default function Breadcrumbs({ className }: { className?: string }) {
  const pathname = usePathname();
  const rawSegments = pathname.split('/').filter(Boolean);

  // Remove role (admin, client, tester) from breadcrumb
  const segments = ['admin', 'client', 'tester'].includes(rawSegments[0])
    ? rawSegments.slice(1)
    : rawSegments;

  const hrefSegments: string[] = [];

  return (
    <nav
  aria-label="Breadcrumb"
  className={`w-full px-0 py-0 text-sm font-medium animate-[fadeIn_0.3s_ease-out] ${className}`}
>
      <ol className="flex items-center flex-wrap gap-2">
        {/* Home */}
        <li className="flex items-center gap-1">
          <Link
            href="/"
            className="flex items-center gap-1 text-white hover:text-yellow-500
             transition-colors duration-200"
          >
            <AiFillHome className="text-lg " />
            <span className="font-semibold">Dashboard</span>
          </Link>
        </li>

        {segments.map((segment, index) => {
          if (segment === 'dashboard' && index === 0) return null;

          hrefSegments.push(segment);
          const href = '/' + hrefSegments.join('/');
          const isLast = index === segments.length - 1;
          const label = formatSegment(segment);

          return (
            <Fragment key={href}>
              <li className="text-[#fff] select-none">{'>'}</li>
              <li>
                {isLast ? (
                  <span className=" text-yellow-400 p-0 
                  rounded-md font-semibold 
                  shadow-sm">
                    {label}
                  </span>
                ) : (
                  <Link
                    href={href}
                    className="text-white hover:text-blue-900 
                    transition-colors duration-200 p-0" 
                  >
                    {label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
