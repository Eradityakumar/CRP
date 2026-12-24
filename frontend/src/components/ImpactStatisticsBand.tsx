import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity, ShieldCheck } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface ImpactStat {
  label: string;
  value: string;
  note?: string;
  verified?: boolean;
}

interface ImpactStatisticsBandProps {
  stats: ImpactStat[];
  portfolioCounts: { name: string; count: number }[];
}

export function ImpactStatisticsBand({ stats, portfolioCounts }: ImpactStatisticsBandProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-y border-platinum/15 bg-midnight py-20 text-ice">
      <div className="bg-cyber-grid-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="crpf-ambient-glow pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-electric/15 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="crpf-ambient-glow pointer-events-none absolute -left-24 bottom-8 h-72 w-72 rounded-full bg-prism/20 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-8 border-b border-platinum/15 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric/45 bg-sapphire/70 px-3.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-electric-glow">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>05 / Verified Institutional Telemetry</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ice sm:text-5xl">
              Data-Backed <span className="crpf-text-electric-shimmer">Ecosystem Metrics</span>
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-platinum/80 lg:col-span-5 lg:text-right">
            All metrics reflect administrator-verified records stored dynamically in the CRPF PostgreSQL platform.
          </p>
        </div>

        {/* Glowing Numeric Telemetry Matrix with Animated Connecting SVG Conduit */}
        <div className="relative mt-12">
          <svg
            viewBox="0 0 1200 12"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-8 right-8 top-12 hidden h-3 lg:block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="impact-conduit" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#A78B71" />
                <stop offset="50%" stopColor="#DECDB9" />
                <stop offset="100%" stopColor="#C5A572" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1="6"
              x2="1200"
              y2="6"
              stroke="url(#impact-conduit)"
              strokeOpacity="0.55"
              strokeWidth="2"
              className="crpf-conduit-flow"
            />
          </svg>

          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={prefersReduced ? undefined : { y: -6 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group relative rounded-2xl border border-platinum/20 bg-sapphire-card/85 p-6 backdrop-blur-xl transition-all hover:border-electric/70 hover:shadow-electric-glow"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      idx % 2 === 0
                        ? 'bg-electric shadow-[0_0_12px_#C5A572]'
                        : 'bg-platinum shadow-[0_0_12px_#DECDB9]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-platinum/80">
                    <ShieldCheck className="h-3 w-3 text-electric-glow" aria-hidden="true" />
                    <span>Verified</span>
                  </span>
                </div>
                <p className="mt-5 font-display text-4xl font-bold tracking-tight text-ice drop-shadow-[0_0_16px_rgba(197,165,114,0.32)] sm:text-5xl">
                  <AnimatedCounter value={stat.value} />
                </p>
                <p className="mt-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-electric-glow">
                  {stat.label}
                </p>
                {stat.note && <p className="mt-1 text-xs text-platinum/75">{stat.note}</p>}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Interactive Live Platform Index Chart */}
        {portfolioCounts.length > 0 && (
          <div className="mt-10 grid items-center gap-8 rounded-3xl border border-platinum/20 bg-sapphire-card/75 p-7 backdrop-blur-xl lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-electric-glow">
                Live Database Breakdown
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-ice">
                Active Institutional Records
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-platinum/80">
                Real-time visual index of published verticals, training cohorts, faculty/advisory profiles, and approved research outcomes currently live in the ecosystem.
              </p>
            </div>
            <div className="h-44 w-full lg:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={portfolioCounts}>
                  <XAxis dataKey="name" tick={{ fill: '#DECDB9', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(197, 165, 114, 0.14)' }}
                    contentStyle={{
                      backgroundColor: '#241C18',
                      border: '1px solid rgba(197, 165, 114, 0.5)',
                      borderRadius: '12px',
                      color: '#FAF6EF',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {portfolioCounts.map((_, idx) => (
                      <Cell key={idx} fill={idx % 2 === 0 ? '#C5A572' : '#A78B71'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
