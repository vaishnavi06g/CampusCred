export interface Achievement {
  id?: string;
  studentUid: string;
  studentName: string;
  eventName: string;
  organizer: string;
  category: string;
  level: 'College' | 'State' | 'National' | 'International';
  position: 'Winner' | 'Runner-up' | 'Participant';
  certificateUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  points: number;
  rejectionReason?: string;
  createdAt: any;
}

const MOCK_ACHIEVEMENTS: Achievement[] = [
  {
    id: '1',
    studentUid: 'mock-123',
    studentName: 'Demo User',
    eventName: 'Google Solution Challenge',
    organizer: 'Google',
    category: 'Academic',
    level: 'International',
    position: 'Winner',
    certificateUrl: '#',
    status: 'approved',
    points: 80,
    createdAt: new Date()
  },
  {
    id: '2',
    studentUid: 'mock-123',
    studentName: 'Demo User',
    eventName: 'Inter-College Hackathon',
    organizer: 'MIT',
    category: 'Technical',
    level: 'National',
    position: 'Runner-up',
    certificateUrl: '#',
    status: 'pending',
    points: 0,
    createdAt: new Date()
  }
];

export async function uploadAchievement(achievement: Omit<Achievement, 'status' | 'points' | 'createdAt'>) {
  const newAchievement: Achievement = {
    ...achievement,
    id: Math.random().toString(36).substr(2, 9),
    status: 'pending',
    points: 0,
    createdAt: new Date()
  };
  const current = JSON.parse(localStorage.getItem('mock_achievements') || JSON.stringify(MOCK_ACHIEVEMENTS));
  const updated = [newAchievement, ...current];
  localStorage.setItem('mock_achievements', JSON.stringify(updated));
  return newAchievement;
}

export function subscribeToStudentAchievements(studentUid: string, callback: (achievements: Achievement[]) => void) {
  const check = () => {
    const data = JSON.parse(localStorage.getItem('mock_achievements') || JSON.stringify(MOCK_ACHIEVEMENTS));
    callback(data.filter((a: Achievement) => a.studentUid === studentUid));
  };
  check();
  const interval = setInterval(check, 1000);
  return () => clearInterval(interval);
}

export function subscribeToPendingAchievements(callback: (achievements: Achievement[]) => void) {
  const check = () => {
    const data = JSON.parse(localStorage.getItem('mock_achievements') || JSON.stringify(MOCK_ACHIEVEMENTS));
    callback(data.filter((a: Achievement) => a.status === 'pending'));
  };
  check();
  const interval = setInterval(check, 1000);
  return () => clearInterval(interval);
}

export async function verifyAchievement(achievementId: string, status: 'approved' | 'rejected', reason?: string) {
  const data = JSON.parse(localStorage.getItem('mock_achievements') || JSON.stringify(MOCK_ACHIEVEMENTS));
  const updated = data.map((a: Achievement) => {
    if (a.id === achievementId) {
      return { ...a, status, rejectionReason: reason || '' };
    }
    return a;
  });
  localStorage.setItem('mock_achievements', JSON.stringify(updated));
}

export function subscribeToLeaderboard(callback: (users: any[]) => void) {
  const mockLeaderboard = [
    { uid: 'mock-123', displayName: 'Demo User', totalScore: 120, department: 'CS', rollNo: '2021CS001' },
    { uid: 'user-2', displayName: 'Jane Smith', totalScore: 95, department: 'IT', rollNo: '2021IT012' },
    { uid: 'user-3', displayName: 'Bob Johnson', totalScore: 80, department: 'ECE', rollNo: '2021EC005' }
  ];
  callback(mockLeaderboard);
  return () => {};
}
