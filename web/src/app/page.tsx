import Link from 'next/link'
import styles from './page.module.css'
import { getAllConcepts, getIndexContent } from '@/lib/api'
import MarkdownRenderer from '@/components/MarkdownRenderer'
import Dashboard from '@/components/Dashboard'

export default function Home() {
  const concepts = getAllConcepts()
  const indexContent = getIndexContent()
  const totalConcepts = concepts.length

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Wiki Overview</h1>
        <p className={styles.subtitle}>
          Knowledge base compiled from {totalConcepts} concepts
        </p>
      </header>

      <Dashboard />

      <div className={styles.statsRow}>
        <div className={`glass ${styles.statCard}`}>
          <h3>Total Concepts</h3>
          <p className={styles.statNumber}>{totalConcepts}</p>
        </div>
        <div className={`glass ${styles.statCard}`}>
          <h3>Index Generated</h3>
          <p className={styles.statNumber}>Yes</p>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.indexSection}>
          <h2 className={styles.sectionTitle}>Main Index</h2>
          <div className="glass" style={{ padding: '2rem' }}>
            {indexContent ? (
              <MarkdownRenderer content={indexContent} />
            ) : (
              <p>No index.md found in wiki root.</p>
            )}
          </div>
        </div>

        <div className={styles.recentSection}>
          <h2 className={styles.sectionTitle}>Recently Updated</h2>
          <div className={styles.conceptList}>
            {concepts.slice(0, 5).map(concept => (
              <Link 
                href={`/concepts/${concept.slug}`} 
                key={concept.slug}
                className={`glass ${styles.conceptCard}`}
              >
                <h3>{concept.frontmatter.title}</h3>
                <p className={styles.cardSummary}>{concept.frontmatter.summary}</p>
                {concept.frontmatter.updatedAt && (
                  <span className={styles.date}>
                    {new Date(concept.frontmatter.updatedAt).toLocaleDateString()}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
