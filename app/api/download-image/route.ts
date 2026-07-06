import { NextRequest, NextResponse } from 'next/server'
import { isAllowedRemoteImageUrl } from '@/lib/download-image'

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url')
  const filename = request.nextUrl.searchParams.get('filename') ?? 'download.png'

  if (!url || !isAllowedRemoteImageUrl(url)) {
    return NextResponse.json({ message: 'Invalid url' }, { status: 400 })
  }

  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_')

  try {
    const response = await fetch(url)
    if (!response.ok) {
      return NextResponse.json({ message: 'Failed to fetch image' }, { status: 502 })
    }

    const contentType = response.headers.get('Content-Type') ?? 'image/png'
    const buffer = await response.arrayBuffer()

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${safeFilename}"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return NextResponse.json({ message: 'Failed to fetch image' }, { status: 502 })
  }
}
