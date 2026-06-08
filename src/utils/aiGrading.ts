// Mock AI grading utility
export interface GradingResult {
  score: number;
  maxScore: number;
  feedback: string;
  rubricBreakdown: { category: string; points: number; max: number }[];
}

export function gradeShortAnswer(answer: string, rubric: string, maxScore: number): GradingResult {
  // Mock logic - analyze length or keywords (randomized a bit for realism in mock)
  const isComplete = answer.length > 20;
  const isGood = answer.includes('sun') || answer.includes('water') || answer.length > 50;
  
  let scorePercent = 0.5; // base 50%
  if (isComplete) scorePercent += 0.2;
  if (isGood) scorePercent += 0.3;

  scorePercent = Math.min(1, scorePercent);

  // Break down mock rubric
  // e.g. "Accuracy (10), Completeness (5), Structure (5)"
  const breakdown = rubric.split(',').map((r) => {
    const match = r.match(/(.*?)\((\d+)\)/);
    if (match) {
      const max = parseInt(match[2], 10);
      const points = Math.round(max * scorePercent);
      return { category: match[1].trim(), points, max };
    }
    return { category: r.trim(), points: 0, max: 0 };
  }).filter((b) => b.max > 0);

  const calculatedScore = breakdown.reduce((sum, b) => sum + b.points, 0);

  let feedback = 'Good attempt!';
  if (scorePercent === 1) feedback = 'Excellent answer! You hit all the key points perfectly.';
  else if (scorePercent > 0.7) feedback = 'Good job, but you could add a bit more detail.';
  else feedback = 'You need to review this topic carefully and provide a more complete answer.';

  return {
    score: calculatedScore,
    maxScore: maxScore,
    feedback,
    rubricBreakdown: breakdown,
  };
}
