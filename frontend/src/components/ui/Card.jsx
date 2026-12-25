const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
}

export default function Card({
  children,
  padding = 'md',
  hover = false,
  className = '',
  ...props
}) {
  const classes = [
    'rounded-2xl border border-slate-200/80 bg-white shadow-sm',
    hover ? 'transition-shadow hover:shadow-card' : '',
    PADDING_CLASSES[padding] ?? PADDING_CLASSES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  )
}
