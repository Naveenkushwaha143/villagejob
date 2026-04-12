import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCached, setCache } from "@/lib/api-cache";

export async function GET(request: NextRequest) {
  const cacheKey = "skills:all";
  const cached = getCached(cacheKey, 60000);
  if (cached) return NextResponse.json(cached);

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

    const responseData = {
      success: true,
      skills,
      grouped,
      total: skills.length,
    };
    setCache(cacheKey, responseData, 60000);
    return NextResponse.json(responseData, { status: 200 });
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
