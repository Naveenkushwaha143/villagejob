import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'
import { getCached, setCache } from '@/lib/api-cache'

export async function GET(request: NextRequest) {
  const cacheKey = `workers:${request.url}`
  const cached = getCached(cacheKey, 10000)
  if (cached) return NextResponse.json(cached)

  try {
    const { searchParams } = new URL(request.url)

    // Pagination
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '12', 10)))
    const skip = (page - 1) * limit

    // Filters
    const state = searchParams.get('state') || ''
    const district = searchParams.get('district') || ''
    const block = searchParams.get('block') || ''
    const village = searchParams.get('village') || ''
    const wardNo = searchParams.get('wardNo') || ''
    const skill = searchParams.get('skill') || ''
    const gender = searchParams.get('gender') || ''
    const minRate = searchParams.get('minRate') ? parseInt(searchParams.get('minRate')!, 10) : null
    const maxRate = searchParams.get('maxRate') ? parseInt(searchParams.get('maxRate')!, 10) : null
    const search = searchParams.get('search') || ''
    const availableOnly = searchParams.get('available') === 'true'

    // Build where clause (SQLite: NO mode:'insensitive')
    const andConditions: Prisma.WorkerWhereInput[] = []

    // Always filter active users
    andConditions.push({ user: { isActive: true } })

    // Availability
    if (availableOnly) {
      andConditions.push({ isAvailable: true })
    }

    // Gender
    if (gender) {
      andConditions.push({ user: { gender: gender.toLowerCase() } })
    }

    // State filter (exact match for dropdowns, contains for search)
    if (state) {
      andConditions.push({ state: { contains: state } })
    }

    // District filter
    if (district) {
      andConditions.push({ district: { contains: district } })
    }

    // Block filter
    if (block) {
      andConditions.push({ block: { contains: block } })
    }

    // Village filter
    if (village) {
      andConditions.push({ village: { contains: village } })
    }

    // Ward No filter
    if (wardNo) {
      andConditions.push({ wardNo: { contains: wardNo } })
    }

    // Rate range filter
    if (minRate !== null || maxRate !== null) {
      if (minRate !== null && maxRate !== null) {
        andConditions.push({
          OR: [
            { AND: [{ hourlyRate: { gte: minRate } }, { hourlyRate: { lte: maxRate } }] },
            { AND: [{ dailyRate: { gte: minRate } }, { dailyRate: { lte: maxRate } }] },
          ],
        })
      } else if (minRate !== null) {
        andConditions.push({
          OR: [{ hourlyRate: { gte: minRate } }, { dailyRate: { gte: minRate } }],
        })
      } else if (maxRate !== null) {
        andConditions.push({
          OR: [{ hourlyRate: { lte: maxRate } }, { dailyRate: { lte: maxRate } }],
        })
      }
    }

    // Skill filter (use 'some' for relation filters)
    if (skill) {
      andConditions.push({
        skills: {
          some: {
            skill: {
              OR: [
                { nameEnglish: { contains: skill } },
                { nameHindi: { contains: skill } },
                { category: { contains: skill } },
              ],
            },
          },
        },
      })
    }

    // Search filter
    if (search) {
      andConditions.push({
        OR: [
          { user: { firstName: { contains: search } } },
          { user: { lastName: { contains: search } } },
          { village: { contains: search } },
          { block: { contains: search } },
          { district: { contains: search } },
          { state: { contains: search } },
          { bio: { contains: search } },
          { skills: { some: { skill: { nameEnglish: { contains: search } } } } },
          { skills: { some: { skill: { nameHindi: { contains: search } } } } },
        ],
      })
    }

    const cleanWhere: Prisma.WorkerWhereInput = andConditions.length === 1
      ? andConditions[0]
      : { AND: andConditions }

    // Fetch workers with their data
    const [workers, total] = await Promise.all([
      db.worker.findMany({
        where: cleanWhere,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              gender: true,
              age: true,
              phone: true,
              profilePhoto: true,
              isActive: true,
            },
          },
          skills: {
            include: {
              skill: {
                select: {
                  id: true,
                  nameHindi: true,
                  nameEnglish: true,
                  category: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.worker.count({ where: cleanWhere }),
    ])

    // Hide phone numbers in listing
    const safeWorkers = workers.map((worker) => ({
      ...worker,
      user: {
        ...worker.user,
        phone: undefined,
      },
    }))

    const responseData = {
      success: true,
      data: safeWorkers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
    setCache(cacheKey, responseData, 10000)
    return NextResponse.json(responseData)
  } catch (error: unknown) {
    console.error('Workers list error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Failed to fetch workers: ${message}` },
      { status: 500 }
    )
  }
}
