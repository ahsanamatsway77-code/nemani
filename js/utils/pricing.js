/** Rumus biaya — diverifikasi terhadap angka di PDF (Rp138.990 dan Rp73.330). */
export const ADMIN_FEE = 3000;
export const PPN = 0.011;           // 1,1% dari total jasa pemandu
export const EXTRA_PERSON = 15000;  // biaya tambahan per orang ke-2 dst (asumsi dari PDF)
/** Kode promo DEMO — hanya untuk simulasi frontend. */
export const PROMOS = { NEMANI10: { label: 'Diskon 10% jasa pemandu', pct: 0.1 } };

const mins = (t) => { const [h, n] = t.split(':').map(Number); return h * 60 + n; };
export const hoursOf = (s, e) => Math.max(1, Math.ceil((mins(e) - mins(s)) / 60));

export function calc({ dest, guide, people, start, end, promo }) {
  const hours = hoursOf(start, end);
  const ticket = dest.price * people, accom = dest.price;
  const extra = Math.max(0, people - 1) * EXTRA_PERSON, service = guide.price * hours, serviceTotal = service + extra;
  const ppn = Math.round(serviceTotal * PPN);
  const discount = PROMOS[promo] ? Math.round(serviceTotal * PROMOS[promo].pct) : 0;
  return { hours, ticket, accom, extra, service, serviceTotal, ppn, admin: ADMIN_FEE, discount,
    total: ticket + accom + serviceTotal + ppn + ADMIN_FEE - discount };
}
export const rupiah = (n) => `Rp${n.toLocaleString('id-ID')}`;
