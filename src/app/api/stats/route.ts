import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCached, setCache } from '@/lib/api-cache'

export async function GET(request: NextRequest) {
  const cacheKey = `stats:${request.url}`
  const cached = getCached(cacheKey, 15000)
  if (cached) return NextResponse.json(cached)

  try {
    const [workerCount, farmerCount, availableWorkers, skillCount, totalUsers] = await Promise.all([
      db.worker.count({
        where: { user: { isActive: true } },
      }),
      db.farmer.count({
        where: { user: { isActive: true } },
      }),
      db.worker.count({
        where: { user: { isActive: true }, isAvailable: true },
      }),
      db.skill.count(),
      db.user.count({ where: { isActive: true } }),
    ])

    // State distribution
    const workerStates = await db.worker.groupBy({
      by: ['state'],
      where: { user: { isActive: true } },
      _count: true,
    })

    const farmerStates = await db.farmer.groupBy({
      by: ['state'],
      where: { user: { isActive: true } },
      _count: true,
    })

    const stateMap = new Map<string, number>()
    for (const ws of workerStates) {
      stateMap.set(ws.state, (stateMap.get(ws.state) || 0) + ws._count)
    }
    for (const fs of farmerStates) {
      stateMap.set(fs.state, (stateMap.get(fs.state) || 0) + fs._count)
    }

    const statesCovered = stateMap.size

    // Gender distribution
    const maleWorkers = await db.worker.count({
      where: { user: { isActive: true, gender: 'male' } },
    })
    const femaleWorkers = await db.worker.count({
      where: { user: { isActive: true, gender: 'female' } },
    })

    // Skill categories
    const skillCategories = await db.skill.groupBy({
      by: ['category'],
      _count: true,
    })

    // Recent registrations (last 20)
    const recentUsers = await db.user.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        profilePhoto: true,
        createdAt: true,
        worker: {
          select: { id: true },
        },
        farmer: {
          select: { id: true },
        },
      },
    })

    const safeRecentUsers = recentUsers.map((u) => ({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      role: u.role,
      phone: u.phone,
      profilePhoto: u.profilePhoto,
      createdAt: u.createdAt,
      workerId: u.worker?.id ?? null,
      farmerId: u.farmer?.id ?? null,
    }))

    // Top states
    const topStates = Array.from(stateMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([state, count]) => ({ state, count }))

    const responseData = {
      success: true,
      data: {
        totalWorkers: workerCount,
        totalFarmers: farmerCount,
        availableWorkers,
        totalUsers,
        statesCovered,
        skillCount,
        maleWorkers,
        femaleWorkers,
        skillCategories,
        recentUsers: safeRecentUsers,
        topStates,
      },
    }
    setCache(cacheKey, responseData, 15000)
    return NextResponse.json(responseData)
  } catch (error: unknown) {
    console.error('Stats error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Failed to fetch stats: ${message}` },
      { status: 500 }
    )
  }
}
