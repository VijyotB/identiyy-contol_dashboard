import { PillTone } from './status-pill/status-pill.component';

export function severityToTone(severity: string): PillTone {
  switch (severity) {
    case 'High':
      return 'alert';
    case 'Medium':
      return 'flag';
    case 'Low':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function requestStatusToTone(status: string): PillTone {
  switch (status) {
    case 'Approved':
      return 'verified';
    case 'Flagged':
      return 'flag';
    case 'Rejected':
      return 'alert';
    default:
      return 'neutral';
  }
}

export function userStatusToTone(status: string): PillTone {
  return status === 'Active' ? 'verified' : 'neutral';
}

export function timeAgo(isoTimestamp: string): string {
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function truncateHash(hash: string, length = 10): string {
  if (!hash) return '';
  return `${hash.slice(0, length)}…`;
}
