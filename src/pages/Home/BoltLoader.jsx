import VelocityBolt from './VelocityBolt'
import './BoltLoader.css'

export default function BoltLoader() {
  return (
    <div className="bolt-loader" role="status" aria-label="Loading prototype">
      <VelocityBolt firstStrike={100} />
    </div>
  )
}