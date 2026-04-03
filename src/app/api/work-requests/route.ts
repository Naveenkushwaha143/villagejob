import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST: Create a new work request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { senderId, farmerId, workerId, title, description, workType, proposedWage, location, senderName, senderPhone } = body

    // Validate required fields
    if (!senderId || !title) {
      return NextResponse.json(
        { success: false, message: 'senderId and title are required' },
        { status: 400 }
      )
    }

    if (!farmerId && !workerId) {
      return NextResponse.json(
        { success: false, message: 'Either farmerId or workerId is required' },
        { status: 400 }
      )
    }

    // Look up the receiver based on farmerId or workerId
    let receiverId = ''

    if (farmerId) {
      const farmer = await db.farmer.findUnique({
        where: { id: farmerId },
        select: { userId: true },
      })

      if (!farmer) {
        return NextResponse.json(
          { success: false, message: 'Farmer profile not found' },
          { status: 404 }
        )
      }

      receiverId = farmer.userId
    }

    if (workerId) {
      const worker = await db.worker.findUnique({
        where: { id: workerId },
        select: { userId: true },
      })

      if (!worker) {
        return NextResponse.json(
          { success: false, message: 'Worker profile not found' },
          { status: 404 }
        )
      }

      receiverId = worker.userId
    }

    // Create work request
    const workRequest = await db.workRequest.create({
      data: {
        senderId,
        receiverId,
        farmerId: farmerId || null,
        workerId: workerId || null,
        title: title.trim(),
        description: description?.trim() || null,
        workType: workType?.trim() || 'general',
        proposedWage: proposedWage?.trim() || null,
        location: location?.trim() || null,
        senderName: senderName?.trim() || null,
        senderPhone: senderPhone?.trim() || null,
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Work request created successfully',
        data: workRequest,
      },
      { status: 201 }
    )
  } catch (error: unknown) {
    console.error('Create work request error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Failed to create work request: ${message}` },
      { status: 500 }
    )
  }
}

// GET: List work requests for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const userId = searchParams.get('userId')
    const type = searchParams.get('type') || 'all' // sent, received, all

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'userId query parameter is required' },
        { status: 400 }
      )
    }

    // Build where clause based on type
    const whereClause: { OR?: Array<{ senderId: string } | { receiverId: string }> } = {}

    if (type === 'sent') {
      whereClause.OR = [{ senderId: userId }]
    } else if (type === 'received') {
      whereClause.OR = [{ receiverId: userId }]
    } else {
      whereClause.OR = [{ senderId: userId }, { receiverId: userId }]
    }

    const workRequests = await db.workRequest.findMany({
      where: whereClause,
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profilePhoto: true,
            phone: true,
          },
        },
        receiver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profilePhoto: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      success: true,
      data: workRequests,
    })
  } catch (error: unknown) {
    console.error('List work requests error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Failed to fetch work requests: ${message}` },
      { status: 500 }
    )
  }
}
