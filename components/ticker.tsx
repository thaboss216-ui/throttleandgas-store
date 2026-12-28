import { fetchFromTip4Serv } from '@/lib/api-client';

type Payment = Record<string, any>;
async function getPayments(): Promise<Payment[]> {
  try {
    const data: any = await fetchFromTip4Serv('/store/payments?max_page=100').then(r=>r.json());
    const list = Array.isArray(data) ? data : data?.data || data?.payments || [];
    return Array.isArray(list) ? list.filter((p: Payment) => !p.status || String(p.status).toLowerCase().includes('paid') || String(p.status).toLowerCase().includes('complete') || String(p.status).toLowerCase().includes('success')) : [];
  } catch { return []; }
}
const nameOf = (p: Payment) => p.username || p.player_name || p.player || p.name || p.customer_name || p.buyer || 'Player';
const amountOf = (p: Payment) => Number(p.amount ?? p.total ?? p.price ?? p.amount_paid ?? 0);
const productOf = (p: Payment) => p.product_name || p.product?.title || p.product?.name || p.title || p.item || 'a kit';
const dateOf = (p: Payment) => new Date(p.created_at || p.date || p.paid_at || 0);
const money = (n: number) => '$' + n.toFixed(2);

export async function TopTicker() {
  const payments = await getPayments();
  if (!payments.length) return null;
  const items = payments.slice(0, 20).map((p, i) => (
    <span key={i} style={{ marginRight: 48 }}>🎆 {nameOf(p)} bought {productOf(p)} — {money(amountOf(p))}</span>
  ));
  return (
    <div aria-label="Recent purchases" style={{ background: 'linear-gradient(90deg,#12002b,#3b0066,#001a33)', color: '#fff', overflow: 'hidden', whiteSpace: 'nowrap', padding: '8px 0', fontWeight: 700, position: 'relative', zIndex: 60 }}>
      <style>{`@keyframes tagTicker{from{transform:translateX(0)}to{transform:translateX(-50%)}} @media (prefers-reduced-motion: reduce){.tag-ticker{animation:none!important}}`}</style>
      <div className="tag-ticker" style={{ display: 'inline-block', animation: 'tagTicker 40s linear infinite' }}>{items}{items}</div>
    </div>
  );
}

export async function TopContributors() {
  const payments = await getPayments();
  if (!payments.length) return null;
  const now = new Date();
  const agg = (list: Payment[]) => {
    const m = new Map<string, { name: string; total: number; count: number }>();
    for (const p of list) { const n = nameOf(p); const cur = m.get(n) || { name: n, total: 0, count: 0 }; cur.total += amountOf(p); cur.count += 1; m.set(n, cur); }
    return [...m.values()].sort((a, b) => b.total - a.total).slice(0, 5);
  };
  const month = agg(payments.filter(p => { const d = dateOf(p); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth(); }));
  const all = agg(payments);
  const List = ({ title, rows }: { title: string; rows: typeof all }) => rows.length ? (
    <div style={{ flex: '1 1 260px', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(0,255,255,.35)', borderRadius: 16, padding: 16 }}>
      <h3 style={{ fontWeight: 800, marginBottom: 8 }}>{title}</h3>
      <ol>{rows.map((r, i) => <li key={r.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span>{i + 1}. {r.name}</span><span>{money(r.total)} · {r.count} payment{r.count === 1 ? '' : 's'}</span></li>)}</ol>
    </div>
  ) : null;
  return (
    <section aria-label="Top Contributors" style={{ maxWidth: 1100, margin: '24px auto', padding: '0 16px' }}>
      <h2 style={{ fontSize: 28, fontWeight: 900, textAlign: 'center', marginBottom: 12 }}>🏆 Top Contributors — Most Generous</h2>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}><List title="This Month" rows={month} /><List title="All Time" rows={all} /></div>
    </section>
  );
}
