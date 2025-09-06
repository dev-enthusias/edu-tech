export interface AssessmentType {
  _id: string;
  name: string;
  score: number;
}

export interface GradeScheme {
  assessmentTypes: AssessmentType[];
  department: string;
  totalScore: number;
  level: number;
  maxCourseUnits: number;
  minCourseUnits: number;
  semester: string;
}
