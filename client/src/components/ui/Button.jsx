export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700';

  const variants = {
    primary: 'bg-emerald-800 text-white hover:bg-emerald-900 shadow-sm',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm',
    danger: 'bg-rose-700 text-white hover:bg-rose-800',
    ghost: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
  };

  const sizes = {
    sm: 'text-xs px-3 py-2 rounded-lg',
    md: 'text-sm px-4 py-2.5 rounded-lg',
    lg: 'text-sm px-5 py-3 rounded-lg'
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
