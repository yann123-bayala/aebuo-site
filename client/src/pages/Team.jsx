// Page Le bureau : une carte par membre, chargés depuis /api/members.
import { useLang } from '../i18n/LangContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import MemberCard from '../components/MemberCard.jsx';
import { Empty, ErrorMessage, Loading } from '../components/Status.jsx';

export default function Team() {
  const { t } = useLang();
  const { data: members, loading, error } = useApi('/api/members');
  usePageTitle('team.title');

  return (
    <div className="container">
      <div className="page-head">
        <h1>{t('team.title')}</h1>
        <p className="lead">{t('team.lead')}</p>
      </div>
      {loading && <Loading />}
      {error && <ErrorMessage />}
      {members && members.length === 0 && <Empty messageKey="team.none" />}
      {members && members.length > 0 && (
        <div className="team-grid">
          {members.map((member) => <MemberCard key={member.id} member={member} />)}
        </div>
      )}
    </div>
  );
}
