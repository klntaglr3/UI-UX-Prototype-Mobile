import OrbLoader from './OrbLoader'

export const metadata = {
  name: 'OrbLoader',
  description: 'Mobile pull-to-refresh orb indicator.',
  props: {
    mode: ['idle', 'hold', 'loading'],
    size: 'number in pixels',
  },
  states: ['idle', 'hold', 'loading'],
  animations: ['hold fill transition: 0.9s linear', 'loading fill: 1.2s ease-in-out infinite'],
}

export default function OrbLoaderDemo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      {metadata.states.map((mode) => (
        <div key={mode} style={{ display: 'grid', justifyItems: 'center', gap: 8 }}>
          <OrbLoader mode={mode} />
          <span>{mode}</span>
        </div>
      ))}
    </div>
  )
}
