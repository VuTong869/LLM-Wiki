'use client'

import React, { useState, useEffect } from 'react'
import styles from './Dashboard.module.css'
import { Play, Database, MessageSquare } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { AnsiRenderer } from './AnsiRenderer'

export default function Dashboard() {
  const router = useRouter()
  const [provider, setProvider] = useState('anthropic')
  const [apiKey, setApiKey] = useState('')
  const [url, setUrl] = useState('')
  const [query, setQuery] = useState('')
  const [saveQuery, setSaveQuery] = useState(false)
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<string[]>([])

  useEffect(() => {
    const savedProvider = localStorage.getItem('llmwiki_provider')
    const savedKey = localStorage.getItem('llmwiki_api_key')
    if (savedProvider) setProvider(savedProvider)
    if (savedKey) setApiKey(savedKey)
  }, [])

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    setProvider(val)
    localStorage.setItem('llmwiki_provider', val)
  }

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setApiKey(val)
    localStorage.setItem('llmwiki_api_key', val)
  }

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, msg])
  }

  const getEnvConfig = () => {
    return { provider, apiKey }
  }

  const handleIngest = async () => {
    if (!url) return alert('Enter a URL first')
    if (!apiKey) return alert('Enter API Key first')
    setLoading(true)
    addLog(`> Ingesting ${url}...`)
    try {
      const res = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, ...getEnvConfig() })
      })
      const data = await res.json()
      if (data.success) {
        addLog(data.stdout)
      } else {
        addLog(`Error: ${data.stderr || data.error}`)
      }
    } catch (e: any) {
      addLog(`Error: ${e.message}`)
    }
    setLoading(false)
  }

  const handleCompile = async () => {
    if (!apiKey) return alert('Enter API Key first')
    setLoading(true)
    addLog('> Compiling Wiki...')
    try {
      const res = await fetch('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getEnvConfig())
      })
      const data = await res.json()
      if (data.success) {
        addLog(data.stdout)
        router.refresh() // Refresh the server component concepts list
      } else {
        addLog(`Error: ${data.stderr || data.error}`)
      }
    } catch (e: any) {
      addLog(`Error: ${e.message}`)
    }
    setLoading(false)
  }

  const handleQuery = async () => {
    if (!query) return alert('Enter a query first')
    if (!apiKey) return alert('Enter API Key first')
    setLoading(true)
    addLog(`> Querying: "${query}"...`)
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query, save: saveQuery, ...getEnvConfig() })
      })
      const data = await res.json()
      if (data.success) {
        addLog(data.stdout)
        if (saveQuery) router.refresh()
      } else {
        addLog(`Error: ${data.stderr || data.error}`)
      }
    } catch (e: any) {
      addLog(`Error: ${e.message}`)
    }
    setLoading(false)
  }

  return (
    <div className={styles.dashboard}>
      <div className={`glass ${styles.panel}`}>
        <h2 className={styles.panelTitle}>Configuration</h2>
        <div className={styles.actionGroup}>
          <select 
            className={styles.select} 
            value={provider} 
            onChange={handleProviderChange}
          >
            <option value="anthropic">Anthropic (Claude)</option>
            <option value="openai">OpenAI (GPT)</option>
            <option value="gemini">Google (Gemini)</option>
            <option value="ollama">Ollama (Local)</option>
          </select>
          <input 
            type="password" 
            placeholder="API Key (sk-... or AIza...)" 
            className={styles.input}
            value={apiKey}
            onChange={handleKeyChange}
          />
        </div>
      </div>

      <div className={styles.pipeline}>
        {/* Step 1 */}
        <div className={`glass ${styles.stepCard}`}>
          <div className={styles.stepHeader}>
            <div className={styles.stepNumber}>1</div>
            <h3>Ingest Knowledge</h3>
          </div>
          <p className={styles.stepDesc}>Extract meaning from URLs or documents.</p>
          <div className={styles.stepBody}>
            <input 
              type="text" 
              placeholder="https://wikipedia.org/..." 
              className={styles.input}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <button className={styles.button} onClick={handleIngest} disabled={loading}>
              <Database size={16} /> Ingest
            </button>
          </div>
        </div>

        {/* Step 2 */}
        <div className={`glass ${styles.stepCard}`}>
          <div className={styles.stepHeader}>
            <div className={styles.stepNumber}>2</div>
            <h3>Compile Wiki</h3>
          </div>
          <p className={styles.stepDesc}>Build connections and generate pages.</p>
          <div className={styles.stepBody}>
            <button className={`${styles.button} ${styles.primaryBtn}`} onClick={handleCompile} disabled={loading}>
              <Play size={16} /> Build Concept Network
            </button>
          </div>
        </div>

        {/* Step 3 */}
        <div className={`glass ${styles.stepCard}`}>
          <div className={styles.stepHeader}>
            <div className={styles.stepNumber}>3</div>
            <h3>Query & Explore</h3>
          </div>
          <p className={styles.stepDesc}>Ask questions and save insights.</p>
          <div className={styles.stepBody}>
            <input 
              type="text" 
              placeholder="Ask a question..." 
              className={styles.input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className={styles.queryActions}>
              <label className={styles.checkboxLabel}>
                <input 
                  type="checkbox" 
                  checked={saveQuery} 
                  onChange={(e) => setSaveQuery(e.target.checked)}
                />
                Save to Wiki
              </label>
              <button className={`${styles.button} ${styles.primaryBtn}`} onClick={handleQuery} disabled={loading}>
                <MessageSquare size={16} /> Submit
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={`glass ${styles.terminal}`}>
        <div className={styles.terminalHeader}>
          <div className={styles.macButtons}>
            <span className={styles.macClose}></span>
            <span className={styles.macMinimize}></span>
            <span className={styles.macMaximize}></span>
          </div>
          <span className={styles.terminalTitle}>llmwiki ~ terminal</span>
        </div>
        <div className={styles.logs}>
          {logs
            .filter(log => !log.includes('DeprecationWarning: The `punycode` module is deprecated'))
            .map((log, i) => (
            <pre key={i}>
              <AnsiRenderer text={log} />
            </pre>
          ))}
          {loading && (
            <div className={styles.loadingRow}>
              <span className={styles.spinner}></span>
              <span className={styles.spinnerText}>Processing...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
