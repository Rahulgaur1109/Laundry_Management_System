import { cn } from '../../utils/formatters'

const Card = ({ children, className, ...rest }) => (
  <section
    className={cn(
      'rounded-xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/70',
      className,
    )}
    {...rest}
  >
    {children}
  </section>
)

export default Card
