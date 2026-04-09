import { NextResponse } from 'next/server'
import { runCliCommand } from '@/lib/cli'

export async function POST(request: Request) {
  try {
    const reqBody = await request.json()
    const { url, apiKey, provider } = reqBody
    
    if (!url) {
      return NextResponse.json({ success: false, error: 'URL is required' }, { status: 400 })
    }

    const env: Record<string, string> = { LLMWIKI_PROVIDER: provider || 'anthropic' }
    if (provider === 'gemini') env.GEMINI_API_KEY = apiKey
    else if (provider === 'openai') env.OPENAI_API_KEY = apiKey
    else if (provider === 'anthropic') env.ANTHROPIC_API_KEY = apiKey

    const result = await runCliCommand(`ingest "${url}"`, env)
    
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error, stderr: result.stderr }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Ingest completed.', stdout: result.stdout })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
