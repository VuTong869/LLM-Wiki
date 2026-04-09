import { NextResponse } from 'next/server'
import { runCliCommand } from '@/lib/cli'

export async function POST(request: Request) {
  try {
    const { apiKey, provider } = await request.json()

    const env: Record<string, string> = { LLMWIKI_PROVIDER: provider || 'anthropic' }
    if (provider === 'gemini') env.GEMINI_API_KEY = apiKey
    else if (provider === 'openai') env.OPENAI_API_KEY = apiKey
    else if (provider === 'anthropic') env.ANTHROPIC_API_KEY = apiKey

    // Run llmwiki compile
    const result = await runCliCommand('compile', env)
    
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error, stderr: result.stderr }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Compile completed.', stdout: result.stdout })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
