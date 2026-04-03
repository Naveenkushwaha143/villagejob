import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'

export async function GET(request: NextRequest) {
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
    const farmType = searchParams.get('farmType') || ''
    const search = searchParams.get('search') || ''

    // Build where clause
    const andConditions: Prisma.FarmerWhereInput[] = []

    // Always filter active users
    andConditions.push({ user: { isActive: true } })

    // State filter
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

    // Farm type filter
    if (farmType) {
      andConditions.push({ farmType: { contains: farmType } })
    }

    // Search filter
    if (search) {
      andConditions.push({
        OR: [
          { user: { firstName: { contains: search } } },
          { user: { lastName: { contains: search } } },
          { farmName: { contains: search } },
          { village: { contains: search } },
          { block: { contains: search } },
          { district: { contains: search } },
          { state: { contains: search } },
        ],
      })
    }

    const cleanWhere: Prisma.FarmerWhereInput = andConditions.length === 1
      ? andConditions[0]
      : { AND: andConditions }

    // Fetch farmers with their user data
    const [farmers, total] = await Promise.all([
      db.farmer.findMany({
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
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.farmer.count({ where: cleanWhere }),
    ])

    // Hide phone numbers in listing
    const safeFarmers = farmers.map((farmer) => ({
      ...farmer,
      user: {
        ...farmer.user,
        phone: undefined,
      },
    }))

    return NextResponse.json({
      success: true,
      data: safeFarmers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error: unknown) {
    console.error('Farmers list error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Failed to fetch farmers: ${message}` },
      { status: 500 }
    )
  }
}
