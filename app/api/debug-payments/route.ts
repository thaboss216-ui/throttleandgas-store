import { fetchFromTip4Serv } from '@/lib/api-client';
import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  const out: any[] = [];
  for (const path of ['/store/payments?per_page=100', '/store/payments', '/store/payments?max_page=100', '/store/products?per_page=1']) {
    try {
      const res: any = await fetchFromTip4Serv(path);
      const text = await res.text();
      let parsed: any = null; try { parsed = JSON.parse(text); } catch {}
      const list = Array.isArray(parsed) ? parsed : parsed?.payments || parsed?.data || parsed?.products || [];
      out.push({ path, status: res.status, ok: res.ok, keys: parsed ? Object.keys(parsed) : [], count: Array.isArray(list) ? list.length : null, first: Array.isArray(list) && list[0] ? { username: list[0].username, status: list[0].status, amount: list[0].amount, cart: list[0].cart, date: list[0].date, title: list[0].title } : null, error: parsed?.error || parsed?.message || null });
    } catch (e: any) { out.push({ path, error: String(e?.message || e) }); }
  }
  return NextResponse.json(out);
}
