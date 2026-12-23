import { useRef } from 'react'
import tanner from '../assets/tanner.png'

const ALT = 'Tanner stage illustrations for genital and pubic hair, breast, and pubic hair, stages I to V.'

export default function TannerGuide() {
  const thumb = useRef(null)
  const dialog = useRef(null)
  const big = useRef(null)

  // moves the big image from the thumbnail to the center, or back
  const fly = (back) => {
    const a = thumb.current.getBoundingClientRect()
    const b = big.current.getBoundingClientRect()
    const small = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`
    const frames = [{ transform: small }, { transform: 'none' }]
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return big.current.animate(back ? frames.reverse() : frames, { duration: still ? 0 : 320, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }

  const open = () => { dialog.current.showModal(); fly(false) }
  const close = () => { fly(true).onfinish = () => dialog.current.close() }

  return (
    <figure className="ad-guide">
      <button type="button" className="ad-thumb" aria-label="Enlarge Tanner stage guide" onClick={open}>
        <img ref={thumb} src={tanner} alt={ALT} />
      </button>
      <figcaption className="nm-hint">Image source: J Pediatr Endocrinol Metab. 2015;28(3-4):367-74</figcaption>

      <dialog ref={dialog} className="ad-zoom" aria-label="Tanner stage guide" onClick={close}
        onCancel={(e) => { e.preventDefault(); e.stopPropagation(); close() }}
        onClose={(e) => e.stopPropagation()}>
        <img ref={big} src={tanner} alt={ALT} />
      </dialog>
    </figure>
  )
}