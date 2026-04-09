import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'
import styles from './layout.module.css'
import { Book, Search, Home } from 'lucide-react'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'llmwiki',
  description: 'Compiled Knowledge Wiki',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <div className={styles.layout}>
          <aside className={`${styles.sidebar} glass`}>
            <div className={styles.brand}>
              <Book className={styles.brandIcon} />
              <span className={styles.brandName}>llmwiki</span>
            </div>
            
            <nav className={styles.nav}>
              <Link href="/" className={styles.navLink}>
                <Home size={18} />
                <span>Home</span>
              </Link>
              <Link href="/search" className={styles.navLink}>
                <Search size={18} />
                <span>Search</span>
              </Link>
            </nav>
          </aside>
          <main className={styles.main}>
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
