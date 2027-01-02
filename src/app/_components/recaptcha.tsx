'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

type Grecaptcha = {
  render: (container: HTMLElement, params: { sitekey: string }) => number;
  getResponse: (widgetId: number) => string;
  reset: (widgetId: number) => void;
};

type CaptchaWindow = Window & {
  grecaptcha?: Grecaptcha;
  onRecaptchaLoad?: () => void;
};

export type RecaptchaHandle = {
  /** Empty until the visitor has ticked the box */
  getToken: () => string;
  /** A token only works once, so call this after each send */
  reset: () => void;
};

/** Runs the callback once Google's script is ready, adding it the first time. */
function whenReady(callback: (grecaptcha: Grecaptcha) => void) {
  const w = window as CaptchaWindow;
  if (w.grecaptcha?.render) return callback(w.grecaptcha);

  const previous = w.onRecaptchaLoad;
  w.onRecaptchaLoad = () => {
    previous?.();
    callback(w.grecaptcha!);
  };

  if (document.getElementById('recaptcha-script')) return;
  const script = document.createElement('script');
  script.id = 'recaptcha-script';
  script.src =
    'https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit';
  script.async = true;
  script.onerror = () => script.remove();
  document.body.appendChild(script);
}

interface RecaptchaProps {
  ref: Ref<RecaptchaHandle>;
  className?: string;
}

/**
 * One "I'm not a robot" box. A page can hold several, so each one only reads
 * and resets its own widget.
 */
export default function Recaptcha({ ref, className }: RecaptchaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const resetRef = useRef(() => {
    if (widgetId.current !== null) {
      (window as CaptchaWindow).grecaptcha?.reset(widgetId.current);
    }
  });

  useEffect(() => {
    const container = containerRef.current!;
    const reset = resetRef.current;
    let removed = false;

    whenReady((grecaptcha) => {
      if (removed) return;
      // Google won't render twice into one element, so use a fresh one
      const element = document.createElement('div');
      container.replaceChildren(element);
      widgetId.current = grecaptcha.render(element, {
        sitekey: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!,
      });
    });

    return () => {
      removed = true;
      widgetId.current = null;
      container.replaceChildren();
      window.removeEventListener('online', reset);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    getToken() {
      const grecaptcha = (window as CaptchaWindow).grecaptcha;
      if (widgetId.current === null || !grecaptcha) return '';
      return grecaptcha.getResponse(widgetId.current);
    },
    reset() {
      // Resetting offline would replace the widget with a broken frame
      if (navigator.onLine) resetRef.current();
      else window.addEventListener('online', resetRef.current, { once: true });
    },
  }));

  // The widget is a cross-origin iframe, so round it by clipping the wrapper
  return (
    <div
      ref={containerRef}
      className={[
        'w-fit [clip-path:inset(2px_round_10px)] [zoom:0.85]',
        className,
      ].join(' ')}
    />
  );
}
