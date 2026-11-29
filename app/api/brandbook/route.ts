import { activeWorkspace } from '@/lib/workspaces';
import { authorize, forbid } from '@/lib/auth';
import { database } from '@/lib/repository';
import { defaultBrandbook, parseBrandbook } from '@/lib/brandbook';

/**
 * Textos do Brandbook de cada marca (logos, cores e fontes vêm da Identidade visual).
 * GET ?brandId=… → { book }   PUT { brandId, book } → { book }
 */
let ready = false;
async function ensure() {
  if (ready) return;
  await database().prepare('CREATE TABLE IF NOT EXISTS brand_books (brandId TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL, updatedAt TEXT NOT NULL, updatedBy TEXT)').run();
  ready = true;
}
type BrandRow = { id: string; name: string; description: string; voice: string; rules: string; forbidden: string; website: string; instagram: string };
async function brandOf(request: Request, brandId: string) {
  if (!/^[A-Za-z0-9-]{1,80}$/.test(brandId)) return null;
  return database()
    .prepare('SELECT id,name,description,voice,rules,forbidden,website,instagram FROM brands WHERE id=? AND workspaceId=? AND deletedAt IS NULL')
    .bind(brandId, (await activeWorkspace(request)).id)
    .first<BrandRow>();
}

export async function GET(request: Request) {
  const user = await authorize(request);
  if (user instanceof Response) return user;
  await ensure();
  const brand = await brandOf(request, new URL(request.url).searchParams.get('brandId') || '');
  if (!brand) return Response.json({ error: 'Marca não encontrada.' }, { status: 404 });
  const row = await database().prepare('SELECT data, updatedAt FROM brand_books WHERE brandId=?').bind(brand.id).first<{ data: string; updatedAt: string }>();
  const base = defaultBrandbook(brand);
  let saved: unknown = null;
  try {
    saved = row ? JSON.parse(row.data) : null;
  } catch {
    saved = null;
  }
  return Response.json({ book: saved ? parseBrandbook(saved, base) : base, updatedAt: row?.updatedAt ?? null });
}

export async function PUT(request: Request) {
  const user = await authorize(request);
  if (user instanceof Response) return user;
  {
    const denied = forbid(user, 'edit');
    if (denied) return denied;
  }
  if (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin) return Response.json({ error: 'Origem inválida.' }, { status: 403 });
  await ensure();
  try {
    const raw = await request.text();
    if (raw.length > 30_000) throw new Error('Conteúdo muito grande.');
    const data = JSON.parse(raw) as { brandId?: string; book?: unknown };
    const brand = await brandOf(request, data.brandId || '');
    if (!brand) throw new Error('Marca não encontrada.');
    const book = parseBrandbook(data.book, defaultBrandbook(brand));
    const now = new Date().toISOString();
    await database()
      .prepare('INSERT INTO brand_books (brandId,data,updatedAt,updatedBy) VALUES (?,?,?,?) ON CONFLICT(brandId) DO UPDATE SET data=excluded.data, updatedAt=excluded.updatedAt, updatedBy=excluded.updatedBy')
      .bind(brand.id, JSON.stringify(book), now, user.email || '')
      .run();
    return Response.json({ book, updatedAt: now });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'Não consegui salvar.' }, { status: 400 });
  }
}
