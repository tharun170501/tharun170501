import { validateAWSConfig } from "@/lib/aws-config"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const configStatus = validateAWSConfig()
    return NextResponse.json(configStatus)
  } catch (error) {
    console.error("Error checking AWS config:", error)
    return NextResponse.json({ error: "Failed to check AWS configuration" }, { status: 500 })
  }
}
