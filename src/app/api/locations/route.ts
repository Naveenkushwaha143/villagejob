import { NextRequest, NextResponse } from "next/server";
import { locationsData } from "@/lib/data/locations";
import { getCached, setCache } from "@/lib/api-cache";

export async function GET(request: NextRequest) {
  const cacheKey = `locations:${request.url}`;
  const cached = getCached(cacheKey, 300000);
  if (cached) return NextResponse.json(cached);

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "states";
    const stateName = searchParams.get("state");
    const districtName = searchParams.get("district");

    // Return all states
    if (type === "states") {
      const states = locationsData.map((loc) => loc.name);
      const responseData = {
        success: true,
        data: states,
        total: states.length,
      };
      setCache(cacheKey, responseData, 300000);
      return NextResponse.json(responseData, { status: 200 });
    }

    // Return districts for a given state
    if (type === "districts") {
      if (!stateName) {
        return NextResponse.json(
          {
            success: false,
            message: "State name is required for type=districts. Use ?type=districts&state=xxx",
          },
          { status: 400 }
        );
      }

      const stateData = locationsData.find(
        (loc) => loc.name.toLowerCase() === stateName.toLowerCase()
      );

      if (!stateData) {
        return NextResponse.json(
          {
            success: false,
            message: `State "${stateName}" not found.`,
            availableStates: locationsData.map((loc) => loc.name),
          },
          { status: 404 }
        );
      }

      const districts = stateData.districts.map((d) => d.name);
      const responseData = {
        success: true,
        state: stateData.name,
        data: districts,
        total: districts.length,
      };
      setCache(cacheKey, responseData, 300000);
      return NextResponse.json(responseData, { status: 200 });
    }

    // Return blocks for a given state and district
    if (type === "blocks") {
      if (!stateName || !districtName) {
        return NextResponse.json(
          {
            success: false,
            message: "Both state and district names are required for type=blocks. Use ?type=blocks&state=xxx&district=xxx",
          },
          { status: 400 }
        );
      }

      const stateData = locationsData.find(
        (loc) => loc.name.toLowerCase() === stateName.toLowerCase()
      );

      if (!stateData) {
        return NextResponse.json(
          {
            success: false,
            message: `State "${stateName}" not found.`,
            availableStates: locationsData.map((loc) => loc.name),
          },
          { status: 404 }
        );
      }

      const districtData = stateData.districts.find(
        (d) => d.name.toLowerCase() === districtName.toLowerCase()
      );

      if (!districtData) {
        return NextResponse.json(
          {
            success: false,
            message: `District "${districtName}" not found in state "${stateName}".`,
            availableDistricts: stateData.districts.map((d) => d.name),
          },
          { status: 404 }
        );
      }

      // Always append "अन्य" (Other) option so users can type custom block
      const blockList = [...districtData.blocks, "अन्य (अपना ब्लॉक लिखें)"];

      const responseData = {
        success: true,
        state: stateData.name,
        district: districtData.name,
        data: blockList,
        total: blockList.length,
      };
      setCache(cacheKey, responseData, 300000);
      return NextResponse.json(responseData, { status: 200 });
    }

    // Invalid type
    return NextResponse.json(
      {
        success: false,
        message: 'Invalid type parameter. Use "states", "districts", or "blocks".',
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error fetching locations:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch locations.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
