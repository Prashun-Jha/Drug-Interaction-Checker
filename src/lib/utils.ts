import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Drug interaction severity levels
export enum SeverityLevel {
  MINOR = "minor",
  MODERATE = "moderate",
  MAJOR = "major",
  CONTRAINDICATED = "contraindicated",
}

// Emoji mappings for severity levels
export const severityEmoji = {
  [SeverityLevel.MINOR]: "ℹ️",
  [SeverityLevel.MODERATE]: "⚠️",
  [SeverityLevel.MAJOR]: "🚫",
  [SeverityLevel.CONTRAINDICATED]: "⛔",
}

// Function to get color based on severity level
export function getSeverityColor(level: SeverityLevel): string {
  switch (level) {
    case SeverityLevel.MINOR:
      return "bg-blue-100 text-blue-800 border-blue-300"
    case SeverityLevel.MODERATE:
      return "bg-yellow-100 text-yellow-800 border-yellow-300"
    case SeverityLevel.MAJOR:
      return "bg-orange-100 text-orange-800 border-orange-300"
    case SeverityLevel.CONTRAINDICATED:
      return "bg-red-100 text-red-800 border-red-300"
    default:
      return "bg-gray-100 text-gray-800 border-gray-300"
  }
}

// Function to get icon based on severity level
export function getSeverityIcon(level: SeverityLevel): string {
  switch (level) {
    case SeverityLevel.MINOR:
      return "info-circle"
    case SeverityLevel.MODERATE:
      return "alert-triangle"
    case SeverityLevel.MAJOR:
      return "alert-octagon"
    case SeverityLevel.CONTRAINDICATED:
      return "x-octagon"
    default:
      return "help-circle"
  }
} 