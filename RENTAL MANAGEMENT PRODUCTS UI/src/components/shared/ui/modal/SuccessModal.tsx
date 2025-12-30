'use client';

import { Dialog } from '@headlessui/react';
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';

type SuccessModalProps = {
  isOpen: boolean;
  onClose: () => void; // Called before redirect
  title?: string;
  description?: string;
  icon?: ReactNode;
  iconColor?: string;
  buttonText?: string;
  buttonColor?: string;
  redirectPath?: string;
};

export default function SuccessModal({
  isOpen,
  onClose,
  title = 'Success!',
  description = 'Your action was completed successfully.',
  icon,
  iconColor = 'text-green-400',
  buttonText = 'OKAY',
  buttonColor = '#ffb00d',
  redirectPath = '/tester/auth/login',
}: SuccessModalProps) {
  const router = useRouter();

  const handleAction = () => {
    onClose();
    if (redirectPath) {
      router.replace(redirectPath);
    }
  };

  return (
    <Dialog open={isOpen} onClose={() => {}} className="relative z-50">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/60" aria-hidden="true" />

      {/* Modal content */}
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-[#1F1F1F] text-white rounded-2xl shadow-lg max-w-sm w-full p-6 text-center">
          <div className={`mx-auto ${iconColor}`}>
            {icon || (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="mx-auto"
                width="50"
                height="50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2l4-4" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
              </svg>
            )}
          </div>

          <Dialog.Title className="text-xl font-bold mt-4">{title}</Dialog.Title>
          <Dialog.Description className="text-gray-300 mt-2 text-sm">
            {description}
          </Dialog.Description>

          <button
            onClick={handleAction}
            style={{ backgroundColor: buttonColor }}
            className="mt-6 w-full rounded-full hover:opacity-90 transition px-4 py-2 font-semibold"
          >
            {buttonText}
          </button>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
