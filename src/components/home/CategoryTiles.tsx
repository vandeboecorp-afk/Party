import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

interface CategoryTile {
  label: string;
  emoji: string;
  href: string;
  color: string;
  lightColor: string;
}

const TILES: CategoryTile[] = [
  { label: 'Balloons', emoji: '🎈', href: '/balloons', color: '#E91E8C', lightColor: '#FCE4F2' },
  { label: 'Balloon Bouquets', emoji: '💐', href: '/balloons/bouquets', color: '#9C27B0', lightColor: '#F3E5F5' },
  { label: 'Graduation', emoji: '🎓', href: '/category/graduation', color: '#1565C0', lightColor: '#E3F2FD' },
  { label: 'Shop by Color', emoji: '🌈', href: '/shop-by-color', color: '#E91E8C', lightColor: '#FCE4F2' },
  { label: 'Seasonal', emoji: '🍂', href: '/seasonal', color: '#4CAF50', lightColor: '#E8F5E9' },
  { label: 'Costumes', emoji: '🎭', href: '/costumes', color: '#FF5722', lightColor: '#FBE9E7' },
  { label: 'Birthdays', emoji: '🎂', href: '/birthdays', color: '#FFC107', lightColor: '#FFF8E1' },
  { label: 'Custom Printing', emoji: '🖨️', href: '/custom-printing', color: '#009688', lightColor: '#E0F2F1' },
];

export default function CategoryTiles() {
  return (
    <section className="py-14 md:py-16 bg-white">
      <div className="container-xl">
        <div className="text-center mb-10">
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-subtitle">Find exactly what you need for your celebration</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
          {TILES.map((tile) => (
            <Link
              key={tile.href}
              to={tile.href}
              className={cn(
                'group relative rounded-2xl p-5 flex flex-col items-center justify-center gap-3',
                'border-2 hover:shadow-lg transition-all duration-200 hover:-translate-y-1',
                'text-center overflow-hidden',
              )}
              style={{
                backgroundColor: tile.lightColor,
                borderColor: `${tile.color}30`,
              }}
            >
              {/* Background circle accent */}
              <div
                className="absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-20 transition-transform duration-300 group-hover:scale-150"
                style={{ backgroundColor: tile.color }}
              />

              <span className="text-4xl relative z-10 transition-transform duration-300 group-hover:scale-110">
                {tile.emoji}
              </span>

              <span
                className="font-bold text-sm sm:text-base relative z-10 leading-tight transition-colors"
                style={{ color: tile.color }}
              >
                {tile.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
