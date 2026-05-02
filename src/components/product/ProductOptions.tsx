import { cn } from '../../lib/utils';
import type { WCProductAttribute } from '../../lib/types';

interface ProductOptionsProps {
  attributes: WCProductAttribute[];
  selected: Record<string, string>;
  onChange: (attribute: string, value: string) => void;
}

export default function ProductOptions({ attributes, selected, onChange }: ProductOptionsProps) {
  const variationAttributes = attributes.filter(attr => attr.has_variations);

  if (!variationAttributes.length) return null;

  return (
    <div className="space-y-5">
      {variationAttributes.map(attr => {
        const selectedValue = selected[attr.taxonomy] ?? selected[attr.name] ?? '';
        const isColorAttr = attr.name.toLowerCase().includes('color') || attr.taxonomy.toLowerCase().includes('color');

        return (
          <div key={attr.id}>
            <div className="flex items-center gap-2 mb-2.5">
              <span className="text-sm font-bold text-gray-800">{attr.name}:</span>
              {selectedValue && (
                <span className="text-sm text-gray-600 font-medium">{selectedValue}</span>
              )}
            </div>

            {isColorAttr ? (
              // Color swatch selector
              <div className="flex flex-wrap gap-2">
                {attr.terms.map(term => {
                  const isSelected = selectedValue === term.slug || selectedValue === term.name;
                  return (
                    <button
                      key={term.id}
                      onClick={() => onChange(attr.taxonomy || attr.name, term.slug)}
                      title={term.name}
                      className={cn(
                        'relative w-9 h-9 rounded-full border-2 transition-all hover:scale-110',
                        isSelected
                          ? 'border-party-pink ring-2 ring-party-pink ring-offset-2'
                          : 'border-gray-200 hover:border-gray-400',
                      )}
                      style={{ backgroundColor: term.slug }}
                    >
                      {isSelected && (
                        <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : attr.terms.length <= 8 ? (
              // Button group for small number of options
              <div className="flex flex-wrap gap-2">
                {attr.terms.map(term => {
                  const isSelected = selectedValue === term.slug || selectedValue === term.name;
                  return (
                    <button
                      key={term.id}
                      onClick={() => onChange(attr.taxonomy || attr.name, term.slug)}
                      className={cn(
                        'px-4 py-2 rounded-lg text-sm font-semibold border-2 transition-all',
                        isSelected
                          ? 'border-party-pink bg-party-pink text-white shadow-sm'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-party-pink hover:text-party-pink',
                      )}
                    >
                      {term.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              // Dropdown for many options
              <select
                value={selectedValue}
                onChange={e => onChange(attr.taxonomy || attr.name, e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:outline-none focus:border-party-pink bg-white transition-colors"
              >
                <option value="">Select {attr.name}...</option>
                {attr.terms.map(term => (
                  <option key={term.id} value={term.slug}>
                    {term.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        );
      })}
    </div>
  );
}
