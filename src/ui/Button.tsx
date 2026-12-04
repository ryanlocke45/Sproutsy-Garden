import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'soft' | 'text' | 'danger';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-leaf-700 text-paper hover:bg-leaf-800 disabled:bg-leaf-300',
  ghost: 'border-[1.5px] border-leaf-700/25 text-leaf-800 hover:bg-leaf-50 disabled:opacity-50',
  soft: 'bg-leaf-100 text-leaf-800 hover:bg-leaf-200 disabled:opacity-50',
  text: 'text-leaf-700 hover:underline disabled:opacity-50 px-1',
  danger: 'bg-attention text-paper hover:opacity-90 disabled:opacity-50',
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean; icon?: ReactNode };

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', block = false, icon, className = '', children, type = 'button', ...rest }, ref,
) {
  const size = block ? 'h-[54px] w-full text-body' : 'h-11 px-[18px] text-small';
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-pill font-semibold transition-colors disabled:cursor-not-allowed ${size} ${VARIANT[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
});
