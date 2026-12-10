import SOLAR from '@/shared/assets/solarIcons'
import './Icon.css'

export default function Icon({ name, size = 18, className, focusable }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      {...(focusable === undefined ? {} : { focusable })}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      dangerouslySetInnerHTML={{ __html: SOLAR[name] }}
    />
  )
}
