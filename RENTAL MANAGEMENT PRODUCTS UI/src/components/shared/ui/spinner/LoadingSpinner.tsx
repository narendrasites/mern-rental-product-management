// components/shared/ui/LoadingSpinner.tsx
'use client';

import { motion } from 'framer-motion';

export const LoadingSpinner = ({ size = 24, color = '#7e22ce' }) => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    className="flex items-center justify-center"
    style={{ width: size, height: size }}
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      <motion.path
        d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 9.27455 20.9097 6.80378 19.1414 5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0.5 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          repeatType: 'reverse',
        }}
      />
    </svg>
  </motion.div>
);

// Full page loader variant
export const PageLoader = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-80 z-50">
    <div className="text-center">
      <LoadingSpinner size={48} />
      <p className="mt-4 text-fuchsia-800 font-medium">Loading data...</p>
    </div>
  </div>
);