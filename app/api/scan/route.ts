import { scanCode } from "@/lib/scanner-engine"

export async function POST(request: Request) {
  try {
    const { code } = await request.json()

    if (!code || typeof code !== "string") {
      return Response.json({ error: "Code content is required" }, { status: 400 })
    }

    const result = scanCode(code)

    return Response.json(result, { status: 200 })
  } catch (error) {
    return Response.json({ error: "Failed to scan code" }, { status: 500 })
  }
}
