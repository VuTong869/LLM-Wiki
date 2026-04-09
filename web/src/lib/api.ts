import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const WIKI_DIR = path.join(process.cwd(), 'workspace', 'wiki')
const CONCEPTS_DIR = path.join(WIKI_DIR, 'concepts')

export interface ConceptFrontmatter {
  title: string
  summary: string
  sources?: string[]
  createdAt?: string
  updatedAt?: string
}

export interface Concept {
  slug: string
  frontmatter: ConceptFrontmatter
  content: string
}

export function getAllConceptSlugs() {
  if (!fs.existsSync(CONCEPTS_DIR)) return []
  return fs.readdirSync(CONCEPTS_DIR)
    .filter(file => file.endsWith('.md'))
    .map(file => file.replace(/\.md$/, ''))
}

export function getConceptBySlug(slug: string): Concept | null {
  const fullPath = path.join(CONCEPTS_DIR, `${slug}.md`)
  if (!fs.existsSync(fullPath)) return null

  const fileContents = fs.readFileSync(fullPath, 'utf8')
  const { data, content } = matter(fileContents)

  return {
    slug,
    frontmatter: data as ConceptFrontmatter,
    content,
  }
}

export function getAllConcepts(): Concept[] {
  const slugs = getAllConceptSlugs()
  const concepts = slugs
    .map(slug => getConceptBySlug(slug))
    .filter((c): c is Concept => c !== null)
    .sort((a, b) => {
      // Sort by updatedAt descending
      const aDate = a.frontmatter.updatedAt || a.frontmatter.createdAt || '0'
      const bDate = b.frontmatter.updatedAt || b.frontmatter.createdAt || '0'
      return new Date(bDate).getTime() - new Date(aDate).getTime()
    })
  return concepts
}

export function getIndexContent(): string {
  const indexPath = path.join(WIKI_DIR, 'index.md')
  if (fs.existsSync(indexPath)) {
    const fileContents = fs.readFileSync(indexPath, 'utf8')
    return matter(fileContents).content
  }
  return ''
}
