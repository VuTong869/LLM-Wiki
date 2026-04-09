import React from 'react'
import ReactMarkdown from 'react-markdown'
import Link from 'next/link'
import { slugify } from '@/lib/utils'

interface MarkdownRendererProps {
  content: string
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // Pre-process content to convert wikilinks and citations
  let processedContent = content
  
  // Convert Obsidian-style wikilinks: [[Concept Name]] -> [Concept Name](/concepts/concept-name)
  processedContent = processedContent.replace(/\[\[(.*?)\]\]/g, (match, p1) => {
    return `[${p1}](/concepts/${slugify(p1)})`
  })

  // Convert citations: ^[source.md] -> <span class="citation">source.md</span>
  // But react-markdown doesn't support HTML implicitly unless rehype-raw is used.
  // Instead of injecting HTML span, we'll convert it to a custom markdown syntax or just a link.
  // Let's use a link with a special pseudo-protocol like citation://
  processedContent = processedContent.replace(/\^\[(.*?)\]/g, (match, p1) => {
    return `[${p1}](citation://${p1})`
  })

  return (
    <div className="markdown-body">
      <ReactMarkdown
        components={{
          a: ({ node, ...props }) => {
            const href = props.href || ''
            
            // Handle our custom citation protocol
            if (href.startsWith('citation://')) {
              const citationText = href.replace('citation://', '')
              return (
                <span className="citation" title={`Source: ${citationText}`}>
                  [{citationText}]
                </span>
              )
            }

            // Handle internal routed links
            if (href.startsWith('/')) {
              return (
                <Link href={href} {...props}>
                  {props.children}
                </Link>
              )
            }

            // External links
            return <a target="_blank" rel="noopener noreferrer" {...props} />
          }
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  )
}
