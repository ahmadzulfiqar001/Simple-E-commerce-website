import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, max = 5, interactive = false, onRate, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.round(rating);
        return (
          <Star
            key={i}
            size={size}
            className={`transition-colors duration-150 ${filled ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'} ${interactive ? 'cursor-pointer hover:text-amber-400 hover:fill-amber-400' : ''}`}
            onClick={() => interactive && onRate && onRate(i + 1)}
          />
        );
      })}
    </div>
  );
}
