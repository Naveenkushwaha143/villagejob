import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { skillsData } from "@/lib/data/skills";

const SUPER_ADMIN_EMAIL = 'naveen.python143@gmail.com';

export async function POST(request: NextRequest) {
  try {
    // Clear existing skills (delete WorkerSkill relations first, then Skills)
    await db.workerSkill.deleteMany();
    await db.skill.deleteMany();

    // Deduplicate skills by nameEnglish+nameHindi
    const seen = new Set<string>();
    const uniqueSkills = skillsData.filter((skill) => {
      const key = `${skill.nameEnglish}|${skill.nameHindi}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Insert unique skills
    const result = await db.skill.createMany({
      data: uniqueSkills.map((skill) => ({
        nameHindi: skill.nameHindi,
        nameEnglish: skill.nameEnglish,
        category: skill.category,
      })),
    });

    // Seed super admin email into AdminEmail table
    const existingAdmin = await db.$queryRawUnsafe<{ id: string }[]>(
      'SELECT id FROM AdminEmail WHERE email = ?',
      SUPER_ADMIN_EMAIL
    );
    if (!existingAdmin || existingAdmin.length === 0) {
      await db.$executeRawUnsafe(
        'INSERT INTO AdminEmail (id, email, addedBy, isActive) VALUES (?, ?, ?, 1)',
        `super-admin-${Date.now()}`,
        SUPER_ADMIN_EMAIL,
        'SYSTEM'
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Successfully seeded ${result.count} skills and super admin email into the database.`,
        count: result.count,
        unique: uniqueSkills.length,
        superAdminEmail: SUPER_ADMIN_EMAIL,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error seeding skills:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to seed skills into the database.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
