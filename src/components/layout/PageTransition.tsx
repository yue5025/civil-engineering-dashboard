import { ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function PageTransition({ children, className = '' }: PageTransitionProps) {
  return (
    <div
      className={`animate-fade-in ${className}`}
      style={{
        animationDuration: '300ms',
      }}
    >
      {children}
    </div>
  );
}

// 滑动进入动画
export function SlideIn({ children, className = '', delay = 0 }: PageTransitionProps & { delay?: number }) {
  return (
    <div
      className={`animate-slide-in-up ${className}`}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: '400ms',
      }}
    >
      {children}
    </div>
  );
}

// 缩放进入动画
export function ScaleIn({ children, className = '', delay = 0 }: PageTransitionProps & { delay?: number }) {
  return (
    <div
      className={`animate-scale-in ${className}`}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: '300ms',
      }}
    >
      {children}
    </div>
  );
}
