import { Reward } from '../types';

export const mockRewards: Reward[] = Array.from({ length: 20 }).map((_, i) => ({
  id: `reward_${i + 1}`,
  title: `Thành tựu ${i + 1}`,
  type: i % 4 === 0 ? 'Gold' : i % 3 === 0 ? 'Silver' : i % 2 === 0 ? 'Bronze' : 'Special',
  description: 'Ghi nhận cho nỗ lực học tập xuất sắc của bạn.',
  imageUrl: `https://api.dicebear.com/7.x/shapes/svg?seed=Award${i}`,
}));
