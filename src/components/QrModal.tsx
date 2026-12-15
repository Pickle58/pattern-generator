'use client';

import { useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from './ui/Button';
import { X } from 'lucide-react';

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  link: string;
  title: string;
}

/** A QR code for the current pattern page, so a phone can open the same link. */
export function QrModal({ isOpen, onClose, link, title }: QrModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-title"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="qr-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Scan to open on your phone
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Point your phone camera at the code.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close QR code">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="mt-5 flex justify-center rounded-lg bg-white p-3">
          <QRCodeSVG
            value={link}
            size={220}
            level="M"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#0f172a"
            title={`QR code for ${title}`}
            className="h-auto w-full max-w-[220px]"
          />
        </div>

        <p className="mt-4 break-all text-center text-xs text-gray-500 dark:text-gray-400">{link}</p>
      </div>
    </div>
  );
}
