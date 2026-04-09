import { getConceptBySlug, getAllConceptSlugs } from '@/lib/api'
import { notFound } from 'next/navigation'
import MarkdownRenderer from '@/components/MarkdownRenderer'
import styles from './concept.module.css'
import Link from 'next/link'
import { ArrowLeft, Clock, Link as LinkIcon } from 'lucide-react'

interface ConceptPageProps {
  params: {
    slug: string
  }
}

export function generateStaticParams() {
  const slugs = getAllConceptSlugs()
  return slugs.map(slug => ({ slug }))
}

export default function ConceptPage({ params }: ConceptPageProps) {
  const concept = getConceptBySlug(params.slug)

  if (!concept) {
    notFound()
  }

  return (
    <article className={styles.container}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft size={16} />
        Back to Index
      </Link>
      
      <header className={styles.header}>
        <h1 className={styles.title}>{concept.frontmatter.title}</h1>
        <p className={styles.summary}>{concept.frontmatter.summary}</p>
        
        <div className={styles.meta}>
          {concept.frontmatter.updatedAt && (
            <div className={styles.metaItem}>
              <Clock size={14} />
              <span>{new Date(concept.frontmatter.updatedAt).toLocaleDateString()}</span>
            </div>
          )}
          {concept.frontmatter.sources && concept.frontmatter.sources.length > 0 && (
            <div className={styles.metaItem}>
              <LinkIcon size={14} />
              <span>{concept.frontmatter.sources.length} Sources</span>
            </div>
          )}
        </div>
      </header>

      <div className={`glass ${styles.content}`}>
        <MarkdownRenderer content={concept.content} />
      </div>

      {concept.frontmatter.sources && concept.frontmatter.sources.length > 0 && (
        <div className={styles.sources}>
          <h3>Sources</h3>
          <ul className={styles.sourceList}>
            {concept.frontmatter.sources.map((source, index) => (
              <li key={index} className={`glass ${styles.sourceItem}`}>
                {source}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
