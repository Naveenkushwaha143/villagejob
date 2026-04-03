import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    // Build the where clause dynamically
    const whereClause: Record<string, unknown> = {};

    if (category) {
      whereClause.category = category;
    }

    if (search) {
      whereClause.OR = [
        { nameHindi: { contains: search } },
        { nameEnglish: { contains: search } },
      ];
    }

    const skills = await db.skill.findMany({
      where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
      orderBy: [{ category: "asc" }, { nameHindi: "asc" }],
    });

    // Group by category
    const grouped = skills.reduce(
      (acc, skill) => {
        const cat = skill.category;
        if (!acc[cat]) {
          acc[cat] = [];
        }
        acc[cat].push(skill);
        return acc;
      },
      {} as Record<string, typeof skills>
    );

    return NextResponse.json(
      {
        success: true,
        skills,
        grouped,
        total: skills.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching skills:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch skills.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
