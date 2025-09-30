import { Button } from "@/components/ui/button"
import { Heart, Star, Users } from "lucide-react"

interface EmptyStateProps {
  type: "matches" | "favorites"
}

export function EmptyState({ type }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center mb-4">
        {type === "matches" ? <Users className="h-8 w-8 text-pink-500" /> : <Star className="h-8 w-8 text-pink-500" />}
      </div>

      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {type === "matches" ? "No matches yet" : "No favorites yet"}
      </h3>

      <p className="text-gray-500 mb-6 max-w-sm">
        {type === "matches"
          ? "Keep swiping to find your perfect match! The more profiles you view, the better our matching gets."
          : "When you find someone special, mark them as a favorite to easily find them here."}
      </p>

      
    </div>
  )
}
