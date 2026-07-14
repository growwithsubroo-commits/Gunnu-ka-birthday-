export interface Memory {
  id: string;
  type: 'image' | 'video' | 'letter';
  url: string; // File path (e.g., /uploads/filename) or external URL (e.g., YouTube/Unsplash)
  title: string;
  caption: string;
  sender: string;
  date: string;
  backgroundStyle?: 'rose' | 'gold' | 'lavender' | 'starry' | 'cream';
  likes?: number;
}

export interface Wish {
  id: string;
  name: string;
  relation?: string;
  text: string;
  avatar?: string;
  timestamp: number;
}

export interface BirthdayState {
  memories: Memory[];
  wishes: Wish[];
}
