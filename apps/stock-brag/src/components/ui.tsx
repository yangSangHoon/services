import { forwardRef, useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

export function Screen({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pt-[max(env(safe-area-inset-top),16px)]">{children}</div>;
}

export function Headline({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <header className="pt-12 pb-10">
      <h1 className="rise text-[26px] leading-[1.35] font-bold tracking-[-0.02em] text-balance">{title}</h1>
      {sub && <p className="mt-2 text-[15px] leading-relaxed text-sub">{sub}</p>}
    </header>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; variant?: 'primary' | 'soft' | 'text' };

export function Button({ loading, variant = 'primary', className = '', children, disabled, ...rest }: ButtonProps) {
  const base =
    'relative inline-flex h-14 w-full items-center justify-center rounded-2xl text-[17px] font-semibold transition-[transform,background-color,opacity] duration-150 active:scale-[0.98] disabled:active:scale-100';
  const tone = {
    primary: 'bg-brand-press text-white hover:bg-brand-deep disabled:bg-fill-2 disabled:text-hint',
    soft: 'bg-brand-soft text-brand-press hover:bg-brand-soft-press disabled:opacity-50',
    text: 'h-11 bg-transparent text-[15px] font-medium text-sub hover:text-ink',
  }[variant];
  return (
    <button {...rest} disabled={disabled || loading} aria-busy={loading || undefined} className={`${base} ${tone} ${className}`}>
      <span className={loading ? 'opacity-0' : ''}>{children}</span>
      {loading && <Spinner className="absolute" />}
    </button>
  );
}

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg className={`size-5 animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
  error?: string;
  prefix?: string;
  trailing?: ReactNode;
};

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, prefix, trailing, className = '', id, ...rest },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;
  const msgId = `${inputId}-msg`;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-2 block text-[13px] font-medium text-ink-2">
        {label}
      </label>
      <div
        className={`flex h-14 items-center rounded-2xl bg-fill px-4 transition-[box-shadow,background-color] duration-150 focus-within:bg-white focus-within:shadow-[inset_0_0_0_2px_var(--color-brand)] ${
          error ? 'shadow-[inset_0_0_0_2px_var(--color-danger)] focus-within:shadow-[inset_0_0_0_2px_var(--color-danger)]' : ''
        }`}
      >
        {prefix && <span className="text-[17px] text-hint">{prefix}</span>}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? msgId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-hint"
          {...rest}
        />
        {trailing}
      </div>
      {(error || hint) && (
        <p id={msgId} className={`mt-2 text-[13px] ${error ? 'text-danger' : 'text-sub'}`} role={error ? 'alert' : undefined}>
          {error || hint}
        </p>
      )}
    </div>
  );
});

export function PasswordField(props: Omit<FieldProps, 'type' | 'trailing'>) {
  const [show, setShow] = useState(false);
  return (
    <Field
      {...props}
      type={show ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="-mr-2 grid size-10 place-items-center rounded-xl text-hint hover:text-ink-2"
          aria-label={show ? '비밀번호 숨기기' : '비밀번호 보기'}
        >
          {show ? <IconEyeOff /> : <IconEye />}
        </button>
      }
    />
  );
}

export function Banner({ tone = 'danger', children }: { tone?: 'danger' | 'info'; children: ReactNode }) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`rounded-2xl px-4 py-3 text-[14px] leading-relaxed ${tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand-press'}`}
    >
      {children}
    </div>
  );
}

/** 하단 고정 CTA (키보드·홈바 고려) */
export function BottomCta({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-6 mt-auto bg-gradient-to-t from-white from-70% to-transparent px-6 pt-6 pb-[max(env(safe-area-inset-bottom),20px)]">
      {children}
    </div>
  );
}

const icon = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const IconEye = () => (
  <svg {...icon}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
);
export const IconEyeOff = () => (
  <svg {...icon}><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
);
export const IconBack = () => (
  <svg {...icon} width={24} height={24}><path d="M15 18l-6-6 6-6" /></svg>
);
export const IconCamera = () => (
  <svg {...icon} width={16} height={16}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const IconMail = () => (
  <svg {...icon} width={28} height={28}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></svg>
);
export const IconUser = () => (
  <svg {...icon} width={40} height={40}><circle cx="12" cy="9" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
);
