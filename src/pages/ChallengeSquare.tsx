import { useState } from 'react';
import { Plus, Search, Swords } from 'lucide-react';
import { ChallengeStatus, GameTitle, gameTitleOptions } from '../constants/enums';
import { ChallengeCard } from '../components/common/ChallengeCard';
import { EmptyState } from '../components/common/EmptyState';
import { useChallenge } from '../hooks/useChallenge';
import { useTeam } from '../hooks/useTeam';
import { usePlayer } from '../hooks/usePlayer';
import type { ChallengeCreateInput } from '../types/challenge';

type TabType = 'all' | 'pending' | 'confirmed' | 'mine';

export function ChallengeSquare() {
  const { challenges, createChallenge, acceptChallenge, confirmChallenge, cancelChallenge } = useChallenge();
  const { teams } = useTeam();
  const { players, currentPlayerId } = usePlayer();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterGame, setFilterGame] = useState<GameTitle | 'all'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState<ChallengeCreateInput>({
    title: '',
    game: GameTitle.CSGO,
    description: '',
    reward: '',
    preferredTime: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
  });

  const player = players.find((item) => item.id === currentPlayerId) || players[0];
  const myTeams = teams.filter((team) => player?.teams.includes(team.id));

  const tabs: { key: TabType; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待接单' },
    { key: 'confirmed', label: '已确认' },
    { key: 'mine', label: '我的约战' },
  ];

  const filteredChallenges = challenges.filter((challenge) => {
    if (activeTab === 'pending' && challenge.status !== ChallengeStatus.PENDING) return false;
    if (activeTab === 'confirmed' && challenge.status !== ChallengeStatus.CONFIRMED) return false;
    if (activeTab === 'mine') {
      const isMyTeamIssuer = myTeams.some((t) => t.id === challenge.issuerTeamId);
      const isMyTeamAcceptor = myTeams.some((t) => t.id === challenge.acceptorTeamId);
      if (!isMyTeamIssuer && !isMyTeamAcceptor) return false;
    }
    if (filterGame !== 'all' && challenge.game !== filterGame) return false;
    if (searchKeyword && !challenge.title.includes(searchKeyword) && !challenge.description.includes(searchKeyword)) return false;
    return true;
  });

  const getIssuerTeam = (issuerTeamId: string) => teams.find((t) => t.id === issuerTeamId);
  const getAcceptorTeam = (acceptorTeamId: string | null) => acceptorTeamId ? teams.find((t) => t.id === acceptorTeamId) : undefined;

  const canAcceptChallenge = (challenge: typeof challenges[0]) => {
    return myTeams.length > 0 &&
      challenge.status === ChallengeStatus.PENDING &&
      !myTeams.some((t) => t.id === challenge.issuerTeamId);
  };

  const canConfirmChallenge = (challenge: typeof challenges[0]) => {
    return myTeams.some((t) => t.id === challenge.issuerTeamId) &&
      challenge.status === ChallengeStatus.ACCEPTED;
  };

  const canCancelChallenge = (challenge: typeof challenges[0]) => {
    return myTeams.some((t) => t.id === challenge.issuerTeamId) ||
      myTeams.some((t) => t.id === challenge.acceptorTeamId);
  };

  const handleCreateChallenge = () => {
    if (myTeams.length === 0 || !formData.title.trim()) return;
    const input: ChallengeCreateInput = {
      ...formData,
      preferredTime: new Date(formData.preferredTime).toISOString(),
    };
    void createChallenge(input, myTeams[0].id);
    setShowCreateForm(false);
    setFormData({
      title: '',
      game: GameTitle.CSGO,
      description: '',
      reward: '',
      preferredTime: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    });
  };

  const handleAccept = (challengeId: string) => {
    if (myTeams.length > 0) {
      void acceptChallenge(challengeId, myTeams[0].id);
    }
  };

  return (
    <div className="page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">约战广场</p>
          <h1>寻找对手，一决高下</h1>
        </div>
        <button className="button button--primary" onClick={() => setShowCreateForm(true)}>
          <Plus size={18} /> 发布约战需求
        </button>
      </div>

      <div className="feature-strip">
        <Swords size={28} style={{ color: 'var(--accent)' }} />
        <div>
          <h3>快速约战</h3>
          <p>发布你的约战需求，等待其他战队接单应战</p>
        </div>
        <strong>{challenges.filter((c) => c.status === ChallengeStatus.PENDING).length} 条待接单</strong>
        <strong>{challenges.filter((c) => c.status === ChallengeStatus.CONFIRMED).length} 场已确认</strong>
      </div>

      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={activeTab === tab.key ? 'is-active' : ''}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="filters">
        <input
          type="text"
          className="search"
          placeholder="搜索约战..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
        />
        <div className="tag-row">
          <button
            className={`chip ${filterGame === 'all' ? 'is-active' : ''}`}
            onClick={() => setFilterGame('all')}
          >
            全部游戏
          </button>
          {gameTitleOptions.map((game) => (
            <button
              key={game}
              className={`chip ${filterGame === game ? 'is-active' : ''}`}
              onClick={() => setFilterGame(game)}
            >
              {game}
            </button>
          ))}
        </div>
      </div>

      {showCreateForm && (
        <div className="form-panel">
          <h3>发布约战需求</h3>
          <label>
            约战标题
            <input
              type="text"
              placeholder="例如：周末训练赛，求强队接"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </label>
          <label>
            游戏项目
            <select
              value={formData.game}
              onChange={(e) => setFormData({ ...formData, game: e.target.value as GameTitle })}
            >
              {gameTitleOptions.map((game) => (
                <option key={game} value={game}>{game}</option>
              ))}
            </select>
          </label>
          <label>
            约战说明
            <textarea
              rows={3}
              placeholder="详细描述你的约战需求，包括赛制、地图池等"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </label>
          <label>
            奖励/赌注
            <input
              type="text"
              placeholder="例如：500元红包、训练房周卡"
              value={formData.reward}
              onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
            />
          </label>
          <label>
            期望时间
            <input
              type="datetime-local"
              value={formData.preferredTime}
              onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
            />
          </label>
          <div className="quick-actions">
            <button className="button button--primary" onClick={handleCreateChallenge}>
              发布约战
            </button>
            <button className="button" onClick={() => setShowCreateForm(false)}>
              取消
            </button>
          </div>
        </div>
      )}

      {filteredChallenges.length === 0 ? (
        <EmptyState
          title="暂无约战"
          detail="还没有符合条件的约战，换个筛选条件试试，或者发布你的第一条约战需求！"
        />
      ) : (
        <div className="tournament-grid">
          {filteredChallenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              issuerTeam={getIssuerTeam(challenge.issuerTeamId)}
              acceptorTeam={getAcceptorTeam(challenge.acceptorTeamId)}
              showActions
              onAccept={() => handleAccept(challenge.id)}
              onConfirm={() => void confirmChallenge(challenge.id)}
              onCancel={() => void cancelChallenge(challenge.id)}
              canAccept={canAcceptChallenge(challenge)}
              canConfirm={canConfirmChallenge(challenge)}
              canCancel={canCancelChallenge(challenge)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
