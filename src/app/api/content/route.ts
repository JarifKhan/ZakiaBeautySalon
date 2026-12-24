import { connection, NextResponse } from 'next/server';
import { getStorefrontContent } from '@/lib/services/content';

export async function GET() {
  await connection();
  const content = await getStorefrontContent();
  return NextResponse.json(content);
}
