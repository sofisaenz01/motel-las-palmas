import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 'md', className = '' }) {
  const tamaños = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-8 h-8',
  };

  return (
    <Loader2
      className={`animate-spin ${tamaños[size] || tamaños.md} ${className}`}
      aria-hidden="true"
    />
  );
}
