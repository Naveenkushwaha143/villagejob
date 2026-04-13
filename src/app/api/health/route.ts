import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const startedAt = Date.now()

  try {
    await db.$queryRaw`SELECT 1`

    return NextResponse.json({
      success: true,
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      responseTimeMs: Date.now() - startedAt,
      checks: {
        database: 'up',
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error'

    return NextResponse.json(
      {
        success: false,
        status: 'degraded',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        responseTimeMs: Date.now() - startedAt,
        checks: {
          database: 'down',
        },
        message,
      },
      { status: 503 }
    )
  }
}
