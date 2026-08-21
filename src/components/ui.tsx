import { cva, type VariantProps } from 'class-variance-authority'
import { AlertCircle, LoaderCircle, X } from 'lucide-react'
import { useEffect, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { cn, initials, statusLabel } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition duration-150 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-[0_5px_14px_-8px_var(--color-primary)] hover:brightness-105 active:scale-[.98]',
        secondary: 'bg-muted text-foreground hover:bg-primary/10 active:scale-[.98]',
        outline: 'border bg-card/75 text-foreground hover:bg-muted active:scale-[.98]',
        ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
        danger: 'bg-danger text-white hover:brightness-95 active:scale-[.98]',
      },
      size: { sm: 'min-h-8 rounded-lg px-3 text-xs', md: '', lg: 'min-h-12 px-5 text-base' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { loading?: boolean }
export function Button({ className, variant, size, loading, children, disabled, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} {...props}>{loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}{children}</button>
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('soft-card rounded-xl border border-border/90 bg-card text-card-foreground', className)} {...props} />
}

const fieldClass = 'w-full rounded-lg border bg-card/85 px-3 py-2.5 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60'
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) { return <input className={cn(fieldClass, className)} {...props} /> }
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className={cn(fieldClass, 'min-h-24 resize-y', className)} {...props} /> }
export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select className={cn(fieldClass, className)} {...props} /> }

export function Field({ label, hint, error, required, children }: { label: string; hint?: string; error?: string; required?: boolean; children: ReactNode }) {
  return <label className="grid gap-1.5 text-sm font-medium text-foreground"><span>{label}{required && <span className="ml-1 text-danger" aria-hidden="true">*</span>}</span>{children}{hint && !error && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}{error && <span className="flex items-center gap-1 text-xs font-normal text-danger"><AlertCircle className="size-3" />{error}</span>}</label>
}

export function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  if (src) return <img src={src} alt="" className={cn('size-9 shrink-0 rounded-full object-cover', className)} />
  return <span aria-label={name} className={cn('inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary', className)}>{initials(name)}</span>
}

export function StatusBadge({ status, color }: { status?: string | null; color?: string | null }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground"><span className="size-1.5 rounded-full" style={{ backgroundColor: color ?? 'var(--color-primary)' }} />{statusLabel(status)}</span>
}

export function LoadingBlock({ label = 'Đang tải dữ liệu…' }: { label?: string }) {
  return <div className="flex min-h-48 items-center justify-center gap-3 rounded-2xl border border-dashed bg-card/60 text-sm text-muted-foreground"><LoaderCircle className="size-5 animate-spin text-primary" />{label}</div>
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed bg-card/50 px-6 py-10 text-center"><div className="mb-3 rounded-xl bg-primary/10 p-3 text-primary">{icon}</div><h3 className="font-semibold">{title}</h3><p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</div>
}

export function ErrorBlock({ message, retry }: { message: string; retry?: () => void }) {
  return <div role="alert" className="rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger"><div className="flex gap-2"><AlertCircle className="mt-0.5 size-4 shrink-0" /><div><p className="font-semibold">Không thể tải dữ liệu</p><p className="mt-1 opacity-90">{message}</p>{retry && <button onClick={retry} className="mt-3 font-semibold underline underline-offset-4">Thử lại</button>}</div></div></div>
}

export function Modal({ open, onClose, title, children, footer, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])
  if (!open) return null
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="presentation" onMouseDown={onClose}><section role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()} className={cn('enter max-h-[92dvh] w-full overflow-auto rounded-t-2xl border bg-card shadow-2xl sm:rounded-2xl', wide ? 'sm:max-w-4xl' : 'sm:max-w-lg')}><header className="sticky top-0 z-10 flex items-center justify-between border-b bg-card/95 px-5 py-4 backdrop-blur"><h2 className="text-lg font-bold">{title}</h2><Button variant="ghost" size="sm" className="size-9 p-0" onClick={onClose} aria-label="Đóng hộp thoại"><X className="size-5" /></Button></header><div className="p-5">{children}</div>{footer && <footer className="sticky bottom-0 flex justify-end gap-2 border-t bg-card/95 px-5 py-4 backdrop-blur">{footer}</footer>}</section></div>
}
