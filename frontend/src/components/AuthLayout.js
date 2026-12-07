import React from 'react';
import { Box, Typography } from '@mui/material';
import { BrandMark } from './ui';
import { tokens } from '../theme';

const POINTS = [
  { title: 'Send an invoice', body: 'Upload or generate one, add bank details and submit.' },
  { title: 'See where it stands', body: 'With finance, paid or rejected, with the reason.' },
  { title: 'Every decision is logged', body: 'Documents stay private to you and the finance team.' },
];

// A sample invoice on paper, stamped paid: the one bright thing on the sign-in screen.
// Generic figures only, no client names.
function SampleSlip() {
  const rows = [['Design and edit, 4 films', '1,60,000'], ['IGST 18%', '28,800']];
  return (
    <Box
      aria-hidden
      sx={{
        position: 'relative', width: 340, p: 3, borderRadius: `${tokens.radius.lg}px`, bgcolor: tokens.paper, color: tokens.paperInk,
        boxShadow: '0 1px 0 rgba(255,255,255,0.6) inset, 0 24px 48px -24px rgba(0,0,0,0.8)', transform: 'rotate(-1.5deg)',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 3 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 500 }}>Tax invoice</Typography>
        <Typography sx={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.paperMuted }}>AiC/26-27/0142</Typography>
      </Box>
      {rows.map(([k, v]) => (
        <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid rgba(31,27,22,0.12)' }}>
          <Typography sx={{ fontSize: 13, color: tokens.paperMuted }}>{k}</Typography>
          <Typography sx={{ fontSize: 13, fontFeatureSettings: '"tnum"' }}>{v}</Typography>
        </Box>
      ))}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', pt: 2 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 500 }}>Total</Typography>
        <Typography sx={{ fontSize: 24, fontWeight: 500, fontFeatureSettings: '"tnum"', letterSpacing: '-0.01em' }}>₹1,88,800</Typography>
      </Box>
      <Box
        sx={{
          position: 'absolute', left: 96, bottom: 26, px: 1.5, py: 0.5, border: `2px solid ${tokens.accent}`, borderRadius: '4px',
          color: '#C2368F', fontSize: 14, fontWeight: 600, letterSpacing: '0.08em', transform: 'rotate(-8deg)', opacity: 0.9,
        }}
      >
        PAID
      </Box>
    </Box>
  );
}

/**
 * Two-column sign-in frame: what the desk does on the left (desktop only), the form on the right.
 */
export default function AuthLayout({ children, footer }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(440px, 5fr) 7fr' }, bgcolor: 'background.default' }}>
      {/* Desk panel */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'space-between',
          p: 6, borderRight: `1px solid ${tokens.border}`, bgcolor: tokens.bgDeep,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <BrandMark size={28} />
          <Box sx={{ pl: 1.5, borderLeft: `1px solid ${tokens.border}` }}>
            <Typography sx={{ fontWeight: 500, fontSize: 14, lineHeight: 1.25 }}>Finance desk</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>AI Collective</Typography>
          </Box>
        </Box>

        <Box sx={{ maxWidth: 440 }}>
          <Typography variant="h3" component="p" sx={{ mb: 2, lineHeight: 1.15 }}>
            Partner invoices and payouts
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 5 }}>
            Partners and employees send invoices and salary requests here. Finance pays or rejects each one, with a reason.
          </Typography>
          <Box sx={{ mb: 6 }}><SampleSlip /></Box>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}>
            {POINTS.map(({ title, body }) => (
              <Box component="li" key={title} sx={{ pl: 2, borderLeft: `1px solid ${tokens.borderStrong}` }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{title}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>{body}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
          © {new Date().getFullYear()} AI Collective
        </Typography>
      </Box>

      {/* Form panel */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', px: { xs: 2.5, sm: 4 }, py: 6 }}>
        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.5, mb: 4 }}>
          <BrandMark size={24} />
          <Typography sx={{ fontWeight: 500 }}>Finance desk</Typography>
        </Box>
        <Box sx={{ width: '100%', maxWidth: 400 }}>{children}</Box>
        {footer && <Box sx={{ width: '100%', maxWidth: 400, mt: 4 }}>{footer}</Box>}
      </Box>
    </Box>
  );
}
