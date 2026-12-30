import { Select } from "../ui/select";
import { cn } from "../../lib/utils";

interface CitySelectorProps {
  cities: string[];
  value: string;
  onChange: (city: string) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
  className?: string;
}

export function CitySelector({
  cities,
  value,
  onChange,
  disabled = false,
  id = "city-selector",
  label = "City",
  className,
}: CitySelectorProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="text-xs font-medium text-[var(--muted-foreground)]"
      >
        {label}
      </label>
      <Select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || cities.length === 0}
        className="min-w-[160px]"
      >
        {cities.length === 0 ? (
          <option value="">No cities available</option>
        ) : (
          cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))
        )}
      </Select>
    </div>
  );
}
