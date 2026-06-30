interface Props {
  label: string;
  tone?: 'green' | 'red' | 'amber' | 'blue' | 'gray';
}

const STATUS_TONES: Record<string, Props['tone']> = {
  ACTIVE: 'green',
  SOLD: 'blue',
  INACTIVE: 'gray',
  PENDING_REVIEW: 'amber',
  REJECTED: 'red',
  OPEN: 'amber',
  REVIEWED: 'blue',
  RESOLVED: 'green',
  ADMIN: 'red',
  SHOP_OWNER: 'blue',
  USER: 'gray',
};

export function StatusBadge({ label, tone }: Props) {
  const resolved = tone ?? STATUS_TONES[label] ?? 'gray';
  return <span className={`badge ${resolved}`}>{label.replace('_', ' ')}</span>;
}
