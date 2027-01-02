import { Link } from 'react-router-dom';
import { Terminal } from 'lucide-react';
import { useSite } from '../../lib/SiteProvider';

interface LogoProps {
  inverted?: boolean;
  onClick?: () => void;
}

const Logo = ({ inverted = false, onClick }: LogoProps) => {
  const { settings } = useSite();
  const textColor = inverted ? 'text-white' : 'text-gray-800 dark:text-gray-100';
  const accentColor = inverted ? 'text-blue-400' : 'text-blue-600 dark:text-brand-protoss';
  const name = settings.company_name;

  if (settings.logo_url) {
    return (
      <Link to="/" onClick={onClick} className="flex items-center gap-2" aria-label={`${name} home`}>
        <img src={settings.logo_url} alt={name} className="h-9 w-auto max-w-[180px] object-contain" />
      </Link>
    );
  }

  // Text logo: "CryptDox" keeps its two-colour split; other names show whole.
  const split = name === 'CryptDox' ? ['Crypt', 'Dox'] : [name, ''];
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-2">
      <Terminal className={`h-8 w-8 ${accentColor}`} />
      <span className={`text-2xl font-bold ${textColor}`}>
        {split[0]}
        {split[1] && <span className={accentColor}>{split[1]}</span>}
      </span>
    </Link>
  );
};

export default Logo;
