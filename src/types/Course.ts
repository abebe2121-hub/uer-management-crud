
export interface Course {
  id: number;
  userId: string;
  courseName: string;
  description: string;
  duration: string;
  category: string;
  createdAt: string;
}

export interface CourseRequest {
  courseName: string;
  description: string;
  duration: string;
  category: string;
}
