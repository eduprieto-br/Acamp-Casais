
export interface Evaluation {
  meetingId: number;
  rating: number;
  likedMost: string;
  suggestions: string;
  timestamp: string;
}

export interface Couple {
  id: string;
  husbandName: string;
  wifeName: string;
  husbandPhone: string;
  wifePhone: string;
  selfieUrl?: string;
  teamsServed: string[];
  teamsDesired: string[];
  evaluations: Evaluation[];
}

export enum ViewMode {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface DashboardStats {
  totalCouples: number;
  averageRating: number;
  attendancePerMeeting: number[];
}
