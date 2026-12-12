import styles from './ProjectBadge.module.css'

export default function ProjectOpenSourceBadge({ isOpenSource, lang }) {
  if (!isOpenSource) return null

  return (
    <span className={styles.badge}>
      {lang === 'en' ? 'Open source' : '开源'}
    </span>
  )
}
