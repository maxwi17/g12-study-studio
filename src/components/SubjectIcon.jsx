import { Atom, FlaskConical, Sigma, Dna, BookOpen, ScrollText } from "lucide-react";

const ICON_MAP = {
  physics: Atom,
  chemistry: FlaskConical,
  mathematics: Sigma,
  biology: Dna,
  english: BookOpen,
  myanmar: ScrollText,
};

export function SubjectIcon({ subjectId, size = 22 }) {
  const Icon = ICON_MAP[subjectId] || BookOpen;
  return <Icon size={size} strokeWidth={1.9} />;
}
