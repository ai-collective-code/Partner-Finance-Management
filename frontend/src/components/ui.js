import React from 'react';
import { Box, Typography, Paper, Chip, Avatar, Tooltip, Skeleton, LinearProgress } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CheckRounded, CheckCircleRounded, RadioButtonUncheckedRounded, CloudUploadRounded } from '@mui/icons-material';
import theme, { tokens, tones, transition } from '../theme';
import { statusMeta, roleMeta, PIPELINE, pipelineIndex } from '../utils/status';
import { initials, formatINR, formatRelative } from '../utils/format';

// ─────────────────────────────────────────────────────────────────────────────
// Small, composable building blocks shared by every page. Keep visual decisions
// here so pages describe *what* they show, not how it is styled.
// Redesigned with the unslop skill by Damir Sokolovsky (@heydamir), CC BY 4.0.
// ─────────────────────────────────────────────────────────────────────────────

/** Page title row: title, one-line description and right-aligned actions. */
export function PageHeader({ title, subtitle, eyebrow, actions, sx }) {
  return (
    <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'flex-end' }, justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 4, ...sx }}>
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
            {eyebrow}
          </Typography>
        )}
        <Typography variant="h4" component="h1">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, maxWidth: 640 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>{actions}</Box>}
    </Box>
  );
}

/** Small dot in a tone's colour, used where a category needs colour. */
export function ToneDot({ tone = 'neutral', size = 6, sx }) {
  const t = tones[tone] || tones.neutral;
  return <Box component="span" aria-hidden sx={{ width: size, height: size, borderRadius: '50%', bgcolor: t.dot, flexShrink: 0, display: 'inline-block', ...sx }} />;
}

/** Quiet chip: neutral surface with a hairline; the tone shows as a dot and the text colour. */
export function ToneChip({ tone = 'neutral', label, icon, dot, size = 'small', sx, ...rest }) {
  const t = tones[tone] || tones.neutral;
  return (
    <Chip
      size={size}
      icon={dot ? <ToneDot tone={tone} /> : icon}
      label={label}
      sx={{
        bgcolor: 'rgba(237,237,237,0.04)',
        color: tone === 'neutral' || tone === 'violet' ? 'text.secondary' : t.fg,
        border: `1px solid ${tokens.border}`,
        '& .MuiChip-icon': { color: t.fg, fontSize: 14, ml: 1, mr: -0.25 },
        ...sx,
      }}
      {...rest}
    />
  );
}

/** The one status chip used everywhere a request status is shown. */
export function StatusChip({ status, size = 'small', variant = 'label', sx }) {
  const m = statusMeta(status);
  return (
    <Tooltip title={m.hint} disableHoverListener={!m.hint}>
      <span>
        <ToneChip tone={m.tone} size={size} dot label={variant === 'short' ? m.short : m.label} sx={sx} />
      </span>
    </Tooltip>
  );
}

export function RoleChip({ role, size = 'small', sx }) {
  const m = roleMeta(role);
  return <ToneChip tone="neutral" size={size} label={m.label} sx={sx} />;
}

/** Bordered surface with optional header row. */
export function Surface({ title, subtitle, action, children, padding = 3, sx, contentSx }) {
  return (
    <Paper sx={{ overflow: 'hidden', ...sx }}>
      {(title || action) && (
        <Box sx={{ px: padding, pt: padding - 0.5, pb: 2, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ minWidth: 0 }}>
            {title && <Typography variant="subtitle1" component="h2">{title}</Typography>}
            {subtitle && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>{subtitle}</Typography>}
          </Box>
          {action}
        </Box>
      )}
      <Box sx={{ px: padding, pb: padding, pt: title || action ? 0 : padding, ...contentSx }}>{children}</Box>
    </Paper>
  );
}

/** Numbered form section: "1  Upload invoice" with description and status badge. */
export function SectionCard({ step, title, description, badge, complete, children, id, sx }) {
  return (
    <Paper id={id} component="section" sx={{ p: { xs: 2.5, sm: 3 }, scrollMarginTop: 88, ...sx }}>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', mb: 3 }}>
        {step != null && (
          <Box
            aria-hidden
            sx={{
              width: 28, height: 28, borderRadius: '8px', flexShrink: 0, display: 'grid', placeItems: 'center',
              fontFamily: tokens.mono, fontSize: 12, fontWeight: 500,
              color: complete ? tones.success.fg : 'text.secondary',
              bgcolor: tokens.surfaceRaised,
              border: `1px solid ${tokens.border}`,
              transition: transition(['color']),
            }}
          >
            {complete ? <CheckRounded sx={{ fontSize: 16 }} /> : step}
          </Box>
        )}
        <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="h6" component="h2">{title}</Typography>
            {badge}
          </Box>
          {description && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{description}</Typography>}
        </Box>
      </Box>
      {children}
    </Paper>
  );
}

/**
 * A number with its label and an optional line under it. Stat cards hold numbers only, so `icon`
 * and `tone` are accepted for older callers but not drawn. `attention` marks the card that needs
 * the viewer's action with the AiC square.
 */
export function StatCard({ label, value, hint, loading, onClick, active, attention }) {
  return (
    <Paper
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? !!active : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      sx={{
        p: 2.5, cursor: onClick ? 'pointer' : 'default',
        borderColor: active ? tokens.borderStrong : tokens.border,
        bgcolor: active ? tokens.surfaceRaised : 'background.paper',
        boxShadow: active ? 'inset 0 1px 0 rgba(255,255,255,0.06)' : 'none',
        transition: transition(['border-color', 'background-color']),
        '&:hover': onClick ? { borderColor: tokens.borderStrong } : undefined,
        '&:focus-visible': { outline: 'none', boxShadow: tokens.focusRing },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, minHeight: 20 }}>
        {attention && <SignatureSquare />}
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{label}</Typography>
      </Box>
      {loading ? (
        <Skeleton width="60%" height={36} />
      ) : (
        <Typography sx={{ fontSize: '1.75rem', fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.15, fontFeatureSettings: '"tnum"' }}>
          {value}
        </Typography>
      )}
      {hint && <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mt: 0.5 }}>{hint}</Typography>}
    </Paper>
  );
}

/** The AiC square from the company logo: marks what needs the viewer's attention. */
export function SignatureSquare({ size = 6, sx }) {
  return <Box component="span" aria-hidden sx={{ width: size, height: size, borderRadius: '1px', bgcolor: tokens.accent, flexShrink: 0, display: 'inline-block', ...sx }} />;
}

/** Centered, friendly message for empty lists. */
export function EmptyState({ icon, title, description, action, compact }) {
  return (
    <Box sx={{ textAlign: 'center', py: compact ? 4 : 7, px: 3 }}>
      {icon && (
        <Box sx={{ width: 40, height: 40, mx: 'auto', mb: 2, borderRadius: '10px', display: 'grid', placeItems: 'center', bgcolor: tokens.surfaceRaised, border: `1px solid ${tokens.border}`, color: 'text.disabled', '& svg': { fontSize: 20 } }}>
          {icon}
        </Box>
      )}
      <Typography variant="subtitle1">{title}</Typography>
      {description && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, maxWidth: 380, mx: 'auto' }}>{description}</Typography>}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Box>
  );
}

/** Label above value — for read-only detail grids. */
export function KeyValue({ label, value, mono, strong, sx }) {
  const empty = value === undefined || value === null || value === '';
  return (
    <Box sx={{ minWidth: 0, ...sx }}>
      <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 0.25 }}>{label}</Typography>
      <Typography
        variant="body2"
        sx={{
          color: empty ? 'text.disabled' : 'text.primary',
          fontWeight: strong ? 500 : 400,
          fontFamily: mono ? tokens.mono : undefined,
          fontSize: mono ? '0.8125rem' : undefined,
          wordBreak: 'break-word',
        }}
      >
        {empty ? '—' : value}
      </Typography>
    </Box>
  );
}

/** Small group heading inside cards and drawers, in sentence case. */
export function SectionLabel({ children, sx }) {
  return <Typography variant="overline" component="h3" sx={{ color: 'text.secondary', display: 'block', mb: 1, ...sx }}>{children}</Typography>;
}

/** Avatars are a neutral surface with the initials; people are told apart by name, not colour. */
export const avatarColor = () => '#2E2E31';

export function Person({ name, sub, size = 26 }) {
  if (!name) return <Typography variant="body2" sx={{ color: 'text.disabled' }}>—</Typography>;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      <Avatar sx={{ width: size, height: size, fontSize: size * 0.42, bgcolor: avatarColor(name), color: 'text.secondary' }}>{initials(name)}</Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 500, lineHeight: 1.3 }}>{name}</Typography>
        {sub && <Typography variant="caption" noWrap sx={{ color: 'text.disabled', display: 'block', lineHeight: 1.3 }}>{sub}</Typography>}
      </Box>
    </Box>
  );
}

/** Monospace identifier (request IDs, invoice codes, project codes). */
export function Code({ children, sx, muted }) {
  return (
    <Box component="span" sx={{ fontFamily: tokens.mono, fontSize: '0.8125rem', color: muted ? 'text.secondary' : 'text.primary', ...sx }}>
      {children}
    </Box>
  );
}

/** Compact horizontal progress through the approval pipeline. */
export function PipelineProgress({ status, showLabels = false, sx }) {
  const rejected = status === 'REJ';
  const idx = pipelineIndex(status);
  return (
    <Box sx={{ ...sx }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }} aria-label={`Progress: ${statusMeta(status).label}`}>
        {PIPELINE.map((p, i) => {
          const done = !rejected && i <= idx;
          const current = !rejected && i === idx + 1;
          return (
            <Box
              key={p.key}
              sx={{
                flex: 1, height: 4, borderRadius: 2, minWidth: 16,
                bgcolor: rejected ? 'rgba(229,72,77,0.5)' : done ? tones.success.fg : current ? 'rgba(237,237,237,0.4)' : 'rgba(237,237,237,0.08)',
              }}
            />
          );
        })}
      </Box>
      {showLabels && (
        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.75 }}>
          {PIPELINE.map((p, i) => (
            <Typography key={p.key} variant="caption" sx={{ flex: 1, fontSize: 12, color: !rejected && i <= idx + 1 ? 'text.secondary' : 'text.disabled' }}>
              {p.label}
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
}

/** Large stepper used in detail views: dots, connectors and labels with who/when. */
export function PipelineStepper({ status, events = {} }) {
  const rejected = status === 'REJ';
  const idx = pipelineIndex(status);
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
      {PIPELINE.map((p, i) => {
        const done = !rejected && i <= idx;
        const current = !rejected && i === idx + 1;
        const ev = events[p.key];
        return (
          <React.Fragment key={p.key}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', width: 88, flexShrink: 0 }}>
              <Box
                sx={{
                  width: 24, height: 24, borderRadius: '50%', display: 'grid', placeItems: 'center',
                  bgcolor: tokens.surfaceRaised,
                  border: `1px solid ${done ? 'rgba(76,195,138,0.5)' : current ? 'rgba(237,237,237,0.4)' : tokens.borderStrong}`,
                  color: done ? tones.success.fg : current ? 'text.primary' : 'text.disabled',
                  fontFamily: tokens.mono, fontSize: 12, fontWeight: 500,
                }}
              >
                {done ? <CheckRounded sx={{ fontSize: 14 }} /> : i + 1}
              </Box>
              <Typography variant="caption" sx={{ mt: 1, fontWeight: 500, color: done || current ? 'text.primary' : 'text.disabled', lineHeight: 1.3 }}>
                {p.label}
              </Typography>
              {ev && <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 12, lineHeight: 1.3 }}>{ev}</Typography>}
            </Box>
            {i < PIPELINE.length - 1 && (
              <Box sx={{ flex: 1, height: '1px', mt: '12px', bgcolor: done ? 'rgba(76,195,138,0.5)' : tokens.borderStrong, minWidth: 12 }} />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
}

/**
 * Form progress card: a bar plus one row per section. Rows scroll to their section.
 * items: [{ key, label, anchor }], done: { [key]: boolean }
 */
export function ChecklistCard({ items, done, title = 'Checklist' }) {
  const count = items.filter((c) => done[c.key]).length;
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <Paper sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography variant="subtitle2">{title}</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: tokens.mono }}>{count} of {items.length}</Typography>
      </Box>
      <LinearProgress variant="determinate" value={(count / items.length) * 100} color={count === items.length ? 'success' : 'primary'} sx={{ mb: 2 }} />
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 0.25 }}>
        {items.map((c) => (
          <Box component="li" key={c.key}>
            <Box
              component="button" type="button" onClick={() => scrollTo(c.anchor)}
              sx={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 1.25, px: 1, minHeight: 32, border: 0, borderRadius: '6px',
                bgcolor: 'transparent', color: done[c.key] ? 'text.secondary' : 'text.primary', cursor: 'pointer', font: 'inherit', fontSize: 14, textAlign: 'left',
                transition: transition(['background-color']),
                '&:hover': { bgcolor: 'rgba(237,237,237,0.04)' }, '&:focus-visible': { outline: 'none', boxShadow: tokens.focusRing },
              }}
            >
              {done[c.key]
                ? <CheckCircleRounded sx={{ fontSize: 16, color: tones.success.fg }} />
                : <RadioButtonUncheckedRounded sx={{ fontSize: 16, color: 'text.disabled' }} />}
              <Box component="span" sx={{ flex: 1, textDecoration: done[c.key] ? 'line-through' : 'none', textDecorationColor: 'rgba(237,237,237,0.25)' }}>{c.label}</Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

/** Dashed drop zone for a single file. Calls onFile(file). */
export function FileDropZone({ onFile, title, hint, accept = 'image/*,.webp,.heic,.heif,.pdf', disabled }) {
  const [over, setOver] = React.useState(false);
  return (
    <Box
      component="label"
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f && !disabled) onFile(f); }}
      sx={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', cursor: disabled ? 'default' : 'pointer',
        px: 3, py: 5, borderRadius: `${tokens.radius.lg}px`, border: '1px dashed',
        borderColor: over ? 'rgba(237,237,237,0.48)' : tokens.borderStrong,
        bgcolor: over ? 'rgba(237,237,237,0.05)' : 'rgba(237,237,237,0.015)',
        opacity: disabled ? 0.6 : 1,
        transition: transition(['border-color', 'background-color']),
        '&:hover': disabled ? undefined : { borderColor: 'rgba(237,237,237,0.32)', bgcolor: 'rgba(237,237,237,0.03)' },
        '&:focus-within': { boxShadow: tokens.focusRing },
      }}
    >
      <input type="file" hidden accept={accept} disabled={disabled} onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
      <Box sx={{ width: 40, height: 40, borderRadius: '10px', display: 'grid', placeItems: 'center', mb: 1.5, bgcolor: tokens.surfaceRaised, border: `1px solid ${tokens.border}`, color: 'text.secondary' }}>
        <CloudUploadRounded sx={{ fontSize: 20 }} />
      </Box>
      <Typography variant="subtitle2">{title || 'Drop a file here, or '}<Box component="span" sx={{ textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: 'rgba(237,237,237,0.4)' }}>browse</Box></Typography>
      <Typography variant="caption" sx={{ color: 'text.disabled', mt: 0.5 }}>{hint || 'PDF, JPG, PNG, WEBP or HEIC · up to 10 MB'}</Typography>
    </Box>
  );
}

/**
 * Phone layout for request tables: one tappable row per request.
 * `renderAside(row)` can replace the default right-hand amount (e.g. an action hint).
 */
export function RequestCardList({ rows, loading, onSelect, renderAside }) {
  if (loading) {
    return <Box sx={{ p: 2, display: 'grid', gap: 1.5 }}>{[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={68} />)}</Box>;
  }
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {rows.map((row) => (
        <Box component="li" key={row.id} sx={{ '& + &': { borderTop: `1px solid ${tokens.border}` } }}>
          <Box
            component="button" type="button" onClick={() => onSelect(row)}
            sx={{
              width: '100%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 1.5, alignItems: 'center',
              px: 2, py: 1.75, border: 0, bgcolor: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer',
              '&:active': { bgcolor: 'rgba(237,237,237,0.04)' }, '&:focus-visible': { outline: 'none', boxShadow: 'inset 0 0 0 2px rgba(248,96,192,0.6)' },
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>{row.purpose}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}>
                <StatusChip status={row.status} />
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>{formatRelative(row.ts)}</Typography>
              </Box>
            </Box>
            {renderAside ? renderAside(row) : (
              <Typography variant="body2" sx={{ fontWeight: 500, fontFeatureSettings: '"tnum"', whiteSpace: 'nowrap' }}>{formatINR(row.amount)}</Typography>
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/**
 * The AiC mark, drawn flat after the company logo: the letters AiC with the magenta square
 * tucked behind the C. Used in the sidebar and on the sign-in screens.
 */
export function BrandMark({ size = 32 }) {
  return (
    <Box aria-hidden sx={{ position: 'relative', width: size * 1.5, height: size, flexShrink: 0 }}>
      <Box sx={{ position: 'absolute', right: 0, bottom: size * 0.1, width: size * 0.5, height: size * 0.5, bgcolor: tokens.accent, borderRadius: '2px' }} />
      <Box
        component="span"
        sx={{
          position: 'absolute', left: 0, top: '50%', transform: 'translateY(-52%)',
          fontFamily: tokens.font, fontWeight: 600, fontSize: size * 0.68, lineHeight: 1, letterSpacing: '-0.04em', color: tokens.text,
        }}
      >
        AiC
      </Box>
    </Box>
  );
}

// The invoice slip: totals set on paper, like the documents this desk issues. Its own light
// theme, so text, dividers and the button inside read on the paper.
const slipTheme = createTheme(theme, {
  palette: {
    mode: 'light',
    primary: { main: tokens.paperInk, light: '#3A332B', dark: '#000000', contrastText: tokens.paper },
    background: { default: tokens.paper, paper: tokens.paper },
    text: { primary: tokens.paperInk, secondary: tokens.paperMuted, disabled: '#7B7266' },
    divider: 'rgba(31,27,22,0.12)',
    action: { hover: 'rgba(31,27,22,0.04)', disabledBackground: 'rgba(31,27,22,0.08)', disabled: 'rgba(31,27,22,0.36)' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          backgroundColor: tokens.paperInk, color: tokens.paper, boxShadow: 'none',
          '&:hover': { backgroundColor: '#000000' },
        },
        outlined: { borderColor: 'rgba(31,27,22,0.2)', color: tokens.paperInk, '&:hover': { borderColor: 'rgba(31,27,22,0.4)', backgroundColor: 'rgba(31,27,22,0.04)' } },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: 'rgba(31,27,22,0.12)' } } },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: 'rgba(31,27,22,0.08)' } } },
    MuiCircularProgress: { defaultProps: { color: 'inherit' } },
  },
});

/** Off-white slip that carries a document's total. `rule` is the hairline colour for children. */
export const SLIP_RULE = 'rgba(31,27,22,0.12)';
export function PaperSlip({ children, sx }) {
  return (
    <ThemeProvider theme={slipTheme}>
      <Paper
        sx={{
          p: 3, bgcolor: tokens.paper, color: tokens.paperInk, border: 'none', borderRadius: `${tokens.radius.lg}px`,
          boxShadow: '0 1px 0 rgba(255,255,255,0.6) inset, 0 12px 32px -16px rgba(0,0,0,0.7)',
          ...sx,
        }}
      >
        {children}
      </Paper>
    </ThemeProvider>
  );
}
