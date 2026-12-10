export default function Logo({ size = 'md', className = '' }) {
  const tamaños = {
    sm: 'h-10',
    md: 'h-14',
    lg: 'h-24',
    xl: 'h-32',
  };

  return (
    <img
      src="/logo.png"
      alt="Motel Las Palmas"
      className={`${tamaños[size] || tamaños.md} w-auto object-contain select-none ${className}`}
    />
  );
}
