import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  cta?: { label: string; href?: string; onClick?: () => void };
  className?: string;
}

export default function EmptyState({ icon, title, description, cta, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-4 text-center', className)}>
      {icon && (
        <div className="w-20 h-20 bg-party-pink-50 rounded-full flex items-center justify-center mb-5 text-party-pink">
          {icon}
        </div>
      )}
      <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
      {description && <p className="text-gray-500 text-sm max-w-xs mb-6">{description}</p>}
      {cta && (
        cta.href ? (
          <Link to={cta.href} className="btn-primary">
            {cta.label}
          </Link>
        ) : (
          <button onClick={cta.onClick} className="btn-primary">
            {cta.label}
          </button>
        )
      )}
    </div>
  );
}
