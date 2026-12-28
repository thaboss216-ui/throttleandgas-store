import { fetchFromTip4Serv } from '@/lib/api-client';
type Payment = Record<string, any>;
async function getPayments(): Promise<Payment[]> {
  const paths = ['/store/payments?per_page=100', '/store/payments', '/store/payments?max_page=100'];
  for (const path of paths) {
    try {
      const res: any = await fetchFromTip4Serv(path);
      if (!res?.ok) continue;
      const data: any = await res.json();
      const list = Array.isArray(data) ? data : data?.data || data?.payments || [];
      if (!Array.isArray(list) || !list.length) continue;
      const paid = list.filter((p: Payment) => {
        const s = String(p.status || '').toLowerCase();
        return (s.includes('paid') || s.includes('complete') || s.includes('success')) && Number(p.amount ?? p.total ?? 0) > 0;
      });
      if (paid.length) return paid;
    } catch {}
  }
  return [];
}
const nameOf = (p: Payment) => p.username || p.identifiers?.discord_username || p.player_name || p.name || 'A player';
const amountOf = (p: Payment) => Number(p.amount ?? p.total ?? 0);
const productOf = (p: Payment) => p.cart?.[0]?.name || p.cart?.[0]?.title || p.product_name || p.product?.title || p.product?.name || 'a kit';
const dateOf = (p: Payment) => { const v = p.date ?? p.created_at ?? p.paid_at ?? 0; const n = Number(v); return new Date(n > 0 && n < 10000000000 ? n * 1000 : v); };
export async function TopTicker() {
  const payments = await getPayments();
  if (!payments.length) return null;
  const items = payments.slice(0, 20).map((p, i) => <span key={i} style={{ marginRight: 48 }}>🎆 {nameOf(p)} bought {productOf(p)}</span>);
  return (<div aria-label="Recent purchases" style={{ background: 'linear-gradient(90deg,#12002b,#3b0066,#001a33)', color: '#fff', overflow: 'hidden', whiteSpace: 'nowrap', padding: '6px 0', fontSize: 14, fontWeight: 600 }}><style>{'@keyframes tagTicker{from{transform:translateX(0)}to{transform:translateX(-50%)}}'}</style><div style={{ display: 'inline-block', animation: 'tagTicker 40s linear infinite' }}>{items}{items}</div></div>);
}
export async function TopContributors() {
  const payments = await getPayments();
  if (!payments.length) return null;
  const now = new Date();
  const agg = (list: Payment[]) => { const m = new Map<string, { name: string; total: number }>(); for (const p of list) { const n = nameOf(p); const cur = m.get(n) || { name: n, total: 0 }; cur.total += amountOf(p); m.set(n, cur); } return [...m.values()].sort((a, b) => b.total - a.total).slice(0, 5); };
  const month = agg(payments.filter((p) => { const d = dateOf(p); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }));
  const all = agg(payments);
  const List = ({ title, rows }: { title: string; rows: { name: string }[] }) => rows.length ? (<div style={{ flex: 1, minWidth: 220 }}><h3 style={{ margin: '0 0 8px' }}>{title}</h3><ol style={{ margin: 0, paddingLeft: 22 }}>{rows.map((r, i) => <li key={i}>{i === 0 ? '👑 ' : ''}{r.name}</li>)}</ol></div>) : null;
  return (<section aria-label="Top contributors" style={{ maxWidth: 900, margin: '24px auto', padding: '18px 20px', borderRadius: 16, background: 'linear-gradient(135deg,rgba(59,0,102,.85),rgba(0,26,51,.85))', color: '#fff' }}><h2 style={{ marginTop: 0 }}>🏆 Top Contributors</h2><div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}><List title="This Month" rows={month} /><List title="All Time" rows={all} /></div></section>);
}
