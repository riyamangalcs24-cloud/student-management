import './StatCard.css';

function StatCard({ label, value, helper, icon, tone = 'primary' }) {
  return (
    <article className="stat-card">
      <div className={`stat-card__icon stat-card__icon--${tone}`} aria-hidden="true">
        {icon}
      </div>
      <div className="stat-card__body">
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
        {helper && <span className="stat-card__helper">{helper}</span>}
      </div>
    </article>
  );
}

export default StatCard;
