import { fetchFromTip4Serv } from '@/lib/api-client';
type Payment = Record<string, any>;
async function getPayments(): Promise<Payment[]> {
  const res: any = await fetchFromTip4Serv('/store/payments');
  if (!res?.ok) return [];
  const data: any = await res.json();
  const list = data?.payments || data?.data || [];
  return list.filter((p: Payment) => ['processed','paid','complete','completed','success'].includes(String(p.status || '').toLowerCase()) && Number(p.amount ?? 0) > 0);
}
const nameOf = (p: Payment) => p.username || 'A player';
const productOf = (p: Payment) => typeof p.cart === 'string' ? p.cart : p.cart?.[0]?.name || 'a kit';
const dateOf = (p: Payment) => new Date(Number(p.date) * 1000);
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
  const agg = (list: Payment[]) => { const m = new Map<string, { name: string; total: number }>(); for (const p of list) { const n = nameOf(p); const cur = m.get(n) || { name: n, total: 0 }; cur.total += Number(p.amount ?? 0); m.set(n, cur); } return [...m.values()].sort((a, b) => b.total - a.total).slice(0, 5); };
  const month = agg(payments.filter((p) => { const d = dateOf(p); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }));
  const all = agg(payments);
  const List = ({ title, rows }: { title: string; rows: { name: string }[] }) => rows.length ? (<div style={{ flex: 1, minWidth: 220 }}><h3 style={{ margin: '0 0 8px' }}>{title}</h3><ol style={{ margin: 0, paddingLeft: 22 }}>{rows.map((r, i) => <li key={i}>{i === 0 ? '👑 ' : ''}{r.name}</li>)}</ol></div>) : null;
  return (<section aria-label="Top contributors" style={{ maxWidth: 900, margin: '24px auto', padding: '18px 20px', borderRadius: 16, background: 'linear-gradient(135deg,rgba(59,0,102,.85),rgba(0,26,51,.85))', color: '#fff' }}><h2 style={{ marginTop: 0 }}>🏆 Top Contributors</h2><div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}><List title="This Month" rows={month} /><List title="All Time" rows={all} /></div></section>);
}
