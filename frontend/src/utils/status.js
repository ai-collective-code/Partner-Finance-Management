import {
  HourglassTopRounded,
  FactCheckRounded,
  AccountBalanceRounded,
  PaymentsRounded,
  CheckCircleRounded,
  CancelRounded,
  VerifiedRounded,
  WorkspacePremiumRounded,
  SupervisorAccountRounded,
  PersonRounded,
  HandshakeRounded,
  CodeRounded,
  AdminPanelSettingsRounded,
} from '@mui/icons-material';

// One definition of every request status, used by every chip, filter and stepper in the app.
// Labels describe where the request is *now*, in plain words.
export const STATUS = {
  PND: { label: 'Awaiting finance', short: 'Pending', tone: 'warning', Icon: HourglassTopRounded, hint: 'Submitted — waiting for finance to review' },
  // VRF, OWN and FIN come from older flows (first-line verify, owner approval, approve-then-pay); all now wait on finance
  VRF: { label: 'Awaiting finance', short: 'Pending', tone: 'warning', Icon: FactCheckRounded, hint: 'Verified under the old first-line step — waiting for finance' },
  OWN: { label: 'Awaiting finance', short: 'Pending', tone: 'warning', Icon: AccountBalanceRounded, hint: 'Approved under the old owner step — waiting for finance' },
  FIN: { label: 'Awaiting finance', short: 'Pending', tone: 'warning', Icon: PaymentsRounded, hint: 'Approved under an older flow — waiting for finance to pay' },
  DSB: { label: 'Paid', short: 'Paid', tone: 'success', Icon: CheckCircleRounded, hint: 'Payment disbursed' },
  REJ: { label: 'Rejected', short: 'Rejected', tone: 'danger', Icon: CancelRounded, hint: 'Request was rejected' },
};

export const statusMeta = (s) => STATUS[s] || { label: s || 'Unknown', short: s || '—', tone: 'neutral', Icon: HourglassTopRounded, hint: '' };

// The approval pipeline, in order. A request's position is the index of its status.
export const PIPELINE = [
  { key: 'PND', label: 'Submitted' },
  { key: 'DSB', label: 'Paid' },
];

export const pipelineIndex = (s) => {
  if (s === 'VRF' || s === 'OWN' || s === 'FIN') return 0; // older flows: still waiting on finance
  const i = PIPELINE.findIndex((p) => p.key === s);
  return i < 0 ? 0 : i;
};

// Statuses that still need someone to act
export const OPEN_STATUSES = ['PND', 'VRF', 'OWN', 'FIN'];

export const ROLE = {
  OWN: { label: 'Owner', tone: 'violet', Icon: WorkspacePremiumRounded },
  FIN: { label: 'Finance', tone: 'success', Icon: AccountBalanceRounded },
  VRF: { label: 'Verifier', tone: 'warning', Icon: VerifiedRounded },
  ADM: { label: 'Admin', tone: 'danger', Icon: AdminPanelSettingsRounded },
  EMP: { label: 'Employee', tone: 'accent', Icon: PersonRounded },
  VND: { label: 'Partner', tone: 'info', Icon: HandshakeRounded },
  DEV: { label: 'Developer', tone: 'neutral', Icon: CodeRounded },
};

export const roleMeta = (r) => ROLE[r] || { label: r || 'Member', tone: 'neutral', Icon: SupervisorAccountRounded };
