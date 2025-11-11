export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 })
    }

    if (!file.name.endsWith(".py")) {
      return Response.json({ error: "Only Python (.py) files are supported" }, { status: 400 })
    }

    if (file.size > 5 * 1024 * 1024) {
      return Response.json({ error: "File size must be less than 5MB" }, { status: 400 })
    }

    const content = await file.text()

    return Response.json({
      success: true,
      filename: file.name,
      content,
      size: file.size,
    })
  } catch (error) {
    return Response.json({ error: "Failed to process file" }, { status: 500 })
  }
}
