import { ChallengeStatus } from '../../constants/enums';

interface ChallengeStatusTagProps {
  status: ChallengeStatus;
}

const statusConfig: Record<ChallengeStatus, { label: string; color: string }> = {
  [ChallengeStatus.PENDING]: { label: '待接单', color: '#f59e0b' },
  [ChallengeStatus.ACCEPTED]: { label: '已接单', color: '#3b82f6' },
  [ChallengeStatus.CONFIRMED]: { label: '已确认', color: '#10b981' },
  [ChallengeStatus.IN_PROGRESS]: { label: '进行中', color: '#8b5cf6' },
  [ChallengeStatus.FINISHED]: { label: '已结束', color: '#6b7280' },
  [ChallengeStatus.CANCELLED]: { label: '已取消', color: '#ef4444' },
};

export function ChallengeStatusTag({ status }: ChallengeStatusTagProps) {
  const config = statusConfig[status];
  return (
    <span
      className="game-tag"
      style={{ ['--tag-color' as string]: config.color }}
    >
      <span className="game-tag__icon">●</span>
      {config.label}
    </span>
  );
}
