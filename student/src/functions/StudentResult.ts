import { Course } from "@/types/Course";
import { AssessmentType } from "@/types/GradeScheme";
import { StudentResult } from "@/types/StudentResult";
import { Submission } from "@/types/Submission";

export async function getResultsByStudent(studentId: string) {
  const response = await fetch(`/api/result?studentId=${studentId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);

  // const results: StudentResult[] = data.results;
  // const submissions: Submission[] = results.flatMap((res) => res.submissions);

  const results: (StudentResult & {
    submissions: (Submission & {
      courseAssessmentTypes: {
        course: Course;
        assessmentTypes: AssessmentType[];
      };
    })[];
  })[] = data.results;
  const submissions: (Submission & {
    courseAssessmentTypes: {
      course: Course;
      assessmentTypes: AssessmentType[];
    };
  })[] = results.flatMap((res) => res.submissions);

  const assessmentTypesMap = new Map<
    string,
    {
      course: Course;
      assessmentTypes: AssessmentType[];
    }
  >();
  submissions.forEach((sub) => {
    const types = sub.courseAssessmentTypes as {
      course: Course;
      assessmentTypes: AssessmentType[];
    };
    if (types && !assessmentTypesMap.has(types.course._id)) {
      assessmentTypesMap.set(types.course._id, {
        course: types.course,
        assessmentTypes: types.assessmentTypes,
      });
    }
  });

  const assessmentTypes = Array.from(assessmentTypesMap.values());
  return {
    results,
    submissions,
    assessmentTypes,
    questionArray: data.questions,
  };
}
