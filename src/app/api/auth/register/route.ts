import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

const SUPER_ADMIN_EMAIL = 'naveen.python143@gmail.com'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const {
      email,
      password,
      confirmPassword,
      firstName,
      lastName,
      gender,
      age,
      phone,
      role,
      profilePhoto,
      // Worker fields
      hourlyRate,
      dailyRate,
      bio,
      experience,
      state,
      district,
      block,
      village,
      wardNo,
      pincode,
      isAvailable,
      skills,
      // Farmer fields
      farmName,
      farmType,
    } = body

    // Validation
    const errors: Record<string, string> = {}

    if (!firstName || firstName.trim().length === 0) {
      errors.firstName = 'पहला नाम आवश्यक है'
    }

    if (!lastName || lastName.trim().length === 0) {
      errors.lastName = 'अंतिम नाम आवश्यक है'
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'मान्य ईमेल आवश्यक है'
    }

    if (!password || password.length < 6) {
      errors.password = 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए'
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = 'पासवर्ड मेल नहीं खाते'
    }

    // Phone: must be exactly 10 digits (frontend adds +91 prefix)
    if (!phone || !/^\d{10}$/.test(phone)) {
      errors.phone = 'फ़ोन नंबर ठीक 10 अंकों का होना चाहिए'
    }

    // Pincode: exactly 6 digits
    if (pincode && !/^\d{6}$/.test(pincode)) {
      errors.pincode = 'पिन कोड ठीक 6 अंकों का होना चाहिए'
    }

    // ─── Admin email restriction ─────────────────────────────────────
    if (role === 'admin') {
      const lowerEmail = email.toLowerCase().trim()

      // SUPER ADMIN: Always allowed — this is the bootstrap mechanism
      if (lowerEmail === SUPER_ADMIN_EMAIL) {
        // Auto-ensure super admin exists in AdminEmail table
        const existing = await db.$queryRawUnsafe<{ id: string }[]>(
          'SELECT id FROM AdminEmail WHERE email = ?',
          lowerEmail
        )
        if (!existing || existing.length === 0) {
          await db.$executeRawUnsafe(
            'INSERT INTO AdminEmail (id, email, addedBy, isActive) VALUES (?, ?, ?, 1)',
            `super-${Date.now()}`,
            lowerEmail,
            'SYSTEM'
          )
        }
      } else {
        // Non-super-admin: Must be pre-approved in AdminEmail table
        const allowedAdmin = await db.$queryRawUnsafe<
          { id: string; email: string; isActive: number }[]
        >(
          'SELECT id, email, isActive FROM AdminEmail WHERE email = ? AND isActive = 1',
          lowerEmail
        )

        if (!allowedAdmin || allowedAdmin.length === 0) {
          return NextResponse.json(
            {
              success: false,
              errorCode: 'ADMIN_NOT_AUTHORIZED',
              message: '⚠️ एडमिन रजिस्ट्रेशन अनुमत नहीं। केवल अधिकृत ईमेल ही एडमिन के रूप में रजिस्टर कर सकते हैं। मुख्य एडमिन से संपर्क करें।',
              errors: {
                email: 'यह ईमेल एडमिन रजिस्ट्रेशन के लिए अधिकृत नहीं है। केवल मुख्य एडमिन ही नई एडमिन ईमेल जोड़ सकता है।',
              },
            },
            { status: 403 }
          )
        }
      }
    } else {
      if (!role || !['worker', 'farmer'].includes(role)) {
        errors.role = 'भूमिका मजदूर या किसान होनी चाहिए'
      }
    }

    if (role === 'worker' && (!state || !district)) {
      errors.location = 'राज्य और ज़िला आवश्यक हैं'
    }

    if (role === 'farmer' && (!state || !district)) {
      errors.location = 'राज्य और ज़िला आवश्यक हैं'
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { success: false, errorCode: 'VALIDATION_FAILED', message: 'कृपया सभी आवश्यक फ़ील्ड भरें', errors },
        { status: 400 }
      )
    }

    // Check for duplicate email
    const existingEmail = await db.user.findUnique({ where: { email } })
    if (existingEmail) {
      return NextResponse.json(
        {
          success: false,
          errorCode: 'EMAIL_EXISTS',
          message: 'यह ईमेल पहले से पंजीकृत है। कृपया दूसरा ईमेल डालें या लॉगिन करें।',
          errors: { email: 'यह ईमेल पहले से रजिस्टर हो चुका है। लॉगिन करें या नया ईमेल डालें।' },
        },
        { status: 409 }
      )
    }

    // Check for duplicate phone
    const existingPhone = await db.user.findUnique({ where: { phone } })
    if (existingPhone) {
      return NextResponse.json(
        {
          success: false,
          errorCode: 'PHONE_EXISTS',
          message: 'यह फ़ोन नंबर पहले से पंजीकृत है। कृपया दूसरा नंबर डालें या लॉगिन करें।',
          errors: { phone: 'यह फ़ोन नंबर पहले से रजिस्टर हो चुका है। लॉगिन करें या नया नंबर डालें।' },
        },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gender: gender || 'male',
        age: age ? parseInt(age, 10) : null,
        phone,
        role,
        profilePhoto: profilePhoto || null,
      },
    })

    // ─── Admin role: just create user, no worker/farmer profile ──────
    if (role === 'admin') {
      const { password: _pwd, ...userWithoutPassword } = user
      return NextResponse.json(
        {
          success: true,
          message: 'एडमिन रजिस्ट्रेशन सफल! Admin registration successful!',
          data: { user: userWithoutPassword, profile: null },
        },
        { status: 201 }
      )
    }

    // Create role-specific profile
    if (role === 'worker') {
      // Create worker profile
      const worker = await db.worker.create({
        data: {
          userId: user.id,
          hourlyRate: parseInt(hourlyRate, 10) || 0,
          dailyRate: parseInt(dailyRate, 10) || 0,
          bio: bio || null,
          experience: experience || null,
          state: state.trim(),
          district: district.trim(),
          block: block ? block.trim() : null,
          village: village ? village.trim() : null,
          wardNo: wardNo ? String(wardNo) : null,
          pincode: pincode || null,
          isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
        },
      })

      // Create worker skills if provided
      if (skills && Array.isArray(skills) && skills.length > 0) {
        for (const skillName of skills) {
          // Find or create skill
          const skill = await db.skill.upsert({
            where: {
              nameEnglish_nameHindi: {
                nameEnglish: skillName.nameEnglish,
                nameHindi: skillName.nameHindi || skillName.nameEnglish,
              },
            },
            create: {
              nameHindi: skillName.nameHindi || skillName.nameEnglish,
              nameEnglish: skillName.nameEnglish,
              category: skillName.category || 'general',
            },
            update: {},
          })

          // Create WorkerSkill record
          await db.workerSkill.create({
            data: {
              workerId: worker.id,
              skillId: skill.id,
            },
          })
        }
      }

      // Fetch complete worker data with skills
      const completeWorker = await db.worker.findUnique({
        where: { id: worker.id },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              gender: true,
              age: true,
              phone: true,
              role: true,
              profilePhoto: true,
              isActive: true,
              createdAt: true,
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
      })

      return NextResponse.json(
        {
          success: true,
          message: 'मजदूर रजिस्ट्रेशन सफल! 🎉',
          data: completeWorker,
        },
        { status: 201 }
      )
    } else if (role === 'farmer') {
      // Create farmer profile
      const farmer = await db.farmer.create({
        data: {
          userId: user.id,
          farmName: farmName || null,
          farmType: farmType || null,
          state: state.trim(),
          district: district.trim(),
          block: block ? block.trim() : null,
          village: village ? village.trim() : null,
          wardNo: wardNo ? String(wardNo) : null,
          pincode: pincode || null,
        },
      })

      // Fetch complete farmer data
      const completeFarmer = await db.farmer.findUnique({
        where: { id: farmer.id },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              gender: true,
              age: true,
              phone: true,
              role: true,
              profilePhoto: true,
              isActive: true,
              createdAt: true,
            },
          },
        },
      })

      return NextResponse.json(
        {
          success: true,
          message: 'किसान रजिस्ट्रेशन सफल! 🎉',
          data: completeFarmer,
        },
        { status: 201 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'अमान्य भूमिका' },
      { status: 400 }
    )
  } catch (error: unknown) {
    console.error('Registration error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `रजिस्ट्रेशन विफल: ${message}` },
      { status: 500 }
    )
  }
}
