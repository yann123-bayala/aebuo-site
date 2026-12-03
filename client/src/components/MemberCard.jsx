// Carte d'un membre du bureau (photo ou initiales, nom, rôle).
import { useLang } from '../i18n/LangContext.jsx';

function initials(name) {
  const words = name.split(/\s+/).filter(Boolean);
  const first = words[0] || '';
  const last = words.length > 1 ? words[words.length - 1] : '';
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

export default function MemberCard({ member }) {
  const { pick } = useLang();
  return (
    <article className="member">
      <div className="member-photo">
        {member.photo ? (
          <img src={`/uploads/${member.photo}`} alt={member.name} loading="lazy" />
        ) : (
          <span className="member-initials" aria-hidden="true">{initials(member.name)}</span>
        )}
      </div>
      <h3>{member.name}</h3>
      <p>{pick(member, 'role')}</p>
    </article>
  );
}
