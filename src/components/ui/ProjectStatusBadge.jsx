import { getProjectStatusLabel } from '@/lib/project-showcase'
import styles from './ProjectBadge.module.css'

const colors = { planning: '#7c7cbd', in_progress: '#b87818', completed: '#25866a' }

export default function ProjectStatusBadge({ status, lang }) {
  const color = colors[status] || colors.planning
  return (
    <span className={`${styles.badge} ${styles.status}`} style={{ color }}>
      <span className={styles.statusDot} aria-hidden="true" />
      {getProjectStatusLabel(status, lang)}
    </span>
  )
}
