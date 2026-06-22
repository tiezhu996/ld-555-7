import { Calendar, Gift } from 'lucide-react';
import { gameConfigs } from '../../constants/game-configs';
import { ChallengeStatus } from '../../constants/enums';
import type { Challenge } from '../../types/challenge';
import type { Team } from '../../types/team';
import { formatDateTime } from '../../utils/format';
import { GameTag } from './GameTag';
import { ChallengeStatusTag } from './ChallengeStatusTag';

interface ChallengeCardProps {
  challenge: Challenge;
  issuerTeam?: Team;
  acceptorTeam?: Team;
  showActions?: boolean;
  onAccept?: () => void;
  onConfirm?: () => void;
  onCancel?: () => void;
  canAccept?: boolean;
  canConfirm?: boolean;
  canCancel?: boolean;
}

export function ChallengeCard({
  challenge,
  issuerTeam,
  acceptorTeam,
  showActions = false,
  onAccept,
  onConfirm,
  onCancel,
  canAccept = false,
  canConfirm = false,
  canCancel = false,
}: ChallengeCardProps) {
  const game = gameConfigs[challenge.game];

  return (
    <div className="tournament-card">
      <div className="team-card__top">
        <h3>{challenge.title}</h3>
        <ChallengeStatusTag status={challenge.status} />
      </div>
      <p>{challenge.description}</p>
      <div className="tag-row">
        <GameTag game={challenge.game} />
        <span className="chip" style={{ background: game.color + '22', borderColor: game.color }}>
          <span className="game-tag__icon" style={{ color: game.color }}>🏆</span>
          {challenge.reward}
        </span>
      </div>
      <div className="stat-line">
        <span><Calendar size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />{formatDateTime(challenge.preferredTime)}</span>
        {issuerTeam && <span>发起：{issuerTeam.name}</span>}
        {acceptorTeam && <span>应战：{acceptorTeam.name}</span>}
      </div>
      {challenge.result && (
        <div className="stat-line" style={{ paddingTop: '12px', borderTop: '1px solid var(--line)' }}>
          <strong>结果：{challenge.result.score}</strong>
          <span>胜者：{challenge.result.winnerTeamId}</span>
        </div>
      )}
      {showActions && (
        <div className="quick-actions" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--line)' }}>
          {canAccept && challenge.status === ChallengeStatus.PENDING && (
            <button className="button button--primary" onClick={onAccept}>
              接单应战
            </button>
          )}
          {canConfirm && challenge.status === ChallengeStatus.ACCEPTED && (
            <button className="button button--primary" onClick={onConfirm}>
              确认约战
            </button>
          )}
          {canCancel && challenge.status !== ChallengeStatus.FINISHED && challenge.status !== ChallengeStatus.CANCELLED && (
            <button className="button" onClick={onCancel}>
              取消约战
            </button>
          )}
        </div>
      )}
    </div>
  );
}
