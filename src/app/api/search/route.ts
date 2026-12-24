import { connection, NextRequest, NextResponse } from 'next/server';
import { getCategories, getProducts } from '@/lib/services/catalog';
import { searchCatalog } from '@/lib/search';

export async function GET(request: NextRequest) {
  await connection();
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get('q') || '';
    const category = searchParams.get('category') || undefined;
    const limitParam = Number(searchParams.get('limit') || '8');
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 50) : 8;

    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    const result = searchCatalog(products, categories, q, {
      categorySlug: category,
      sortBy: 'relevance',
    });

    return NextResponse.json({
      query: result.query,
      total: result.total,
      usedTypoFallback: Boolean(result.usedTypoFallback),
      correctedQuery: result.correctedQuery || null,
      categories: result.categories,
      products: result.products.slice(0, limit).map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        brand: p.brand,
        price: p.price,
        compare_at_price: p.compare_at_price,
        image: p.images[0] || '',
        categoryName: p.category?.name || '',
        categorySlug: p.category?.slug || '',
      })),
    });
  } catch (err) {
    console.error('Search API error:', err);
    return NextResponse.json(
      { query: '', total: 0, categories: [], products: [] },
      { status: 500 }
    );
  }
}
