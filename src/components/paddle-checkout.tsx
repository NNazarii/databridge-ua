'use client';

import { useState, useEffect } from 'react';
import { initializePaddle, type Paddle } from '@paddle/paddle-js';

export interface PaddleCheckoutButtonProps {
  priceId:     string;
  label?:      string;
  customData?: Record<string, string>;
  userEmail?:  string;
  className?:  string;
}

export function PaddleCheckoutButton({
  priceId,
  label     = 'Buy Now',
  customData,
  userEmail,
  className,
}: PaddleCheckoutButtonProps) {
  const [paddle,  setPaddle]  = useState<Paddle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializePaddle({
      environment: 'sandbox',
      token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN!,
    }).then((paddleInstance) => {
      if (paddleInstance) {
        setPaddle(paddleInstance);
      }
      setLoading(false);
    }).catch((err: unknown) => {
      console.error('[PaddleCheckoutButton] Failed to initialize Paddle:', err);
      setLoading(false);
    });
  }, []);

  function handleClick() {
    if (!paddle || !priceId) return;
    console.log('Opening Paddle checkout with priceId:', priceId);
    paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      settings: {
        theme: 'light',
        displayMode: 'overlay',
        locale: 'en',
        successUrl: `${window.location.origin}/checkout/success`,
      },
      ...(customData && Object.keys(customData).length > 0 ? { customData } : {}),
      ...(userEmail ? { customer: { email: userEmail } } : {}),
    });
  }

  const defaultClass =
    'inline-flex items-center justify-center gap-2 bg-blue-600 text-white ' +
    'hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed ' +
    'rounded-xl px-6 py-3 font-semibold text-sm transition-colors';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || !paddle || !priceId}
      className={className ?? defaultClass}
      aria-busy={loading}
    >
      {loading ? 'Loading…' : label}
    </button>
  );
}
