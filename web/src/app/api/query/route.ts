import { NextResponse } from 'next/server'
import { runCliCommand } from '@/lib/cli'

export async function POST(request: Request) {
  try {
    const { question, save, apiKey, provider } = await request.json()
    
    if (!question) {
      return NextResponse.json({ success: false, error: 'Question is required' }, { status: 400 })
    }

    const saveFlag = save ? '--save' : ''
    // Need to avoid command injection by properly escaping quotes, or passing via array
    // Since runCliCommand uses exec, we must be careful. For a safer approach we quote the question.
    const safeQuestion = question.replace(/"/g, '\\"')
    
    const env: Record<string, string> = { LLMWIKI_PROVIDER: provider || 'anthropic' }
    if (provider === 'gemini') env.GEMINI_API_KEY = apiKey
    else if (provider === 'openai') env.OPENAI_API_KEY = apiKey
    else if (provider === 'anthropic') env.ANTHROPIC_API_KEY = apiKey

    const result = await runCliCommand(`query "${safeQuestion}" ${saveFlag}`, env)
    
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error, stderr: result.stderr }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Query completed.', stdout: result.stdout })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
