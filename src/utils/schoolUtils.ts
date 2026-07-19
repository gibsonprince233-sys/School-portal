/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AcademicResult } from "../types";

// Helper to calculate grade and remark based on score
export function getGradeAndRemark(total: number): { grade: string; remark: string } {
  if (total >= 75) return { grade: "A1", remark: "Excellent" };
  if (total >= 70) return { grade: "B2", remark: "Very Good" };
  if (total >= 65) return { grade: "B3", remark: "Good" };
  if (total >= 60) return { grade: "C4", remark: "Credit" };
  if (total >= 55) return { grade: "C5", remark: "Credit" };
  if (total >= 50) return { grade: "C6", remark: "Credit" };
  if (total >= 45) return { grade: "D7", remark: "Pass" };
  if (total >= 40) return { grade: "E8", remark: "Fair" };
  return { grade: "F9", remark: "Fail" };
}

// Pre-packaged subjects list
export const STANDARD_SUBJECTS_SS3 = [
  "Mathematics",
  "English Language",
  "Civic Education",
  "Biology",
  "Chemistry",
  "Physics",
  "Agricultural Science",
  "Geography",
  "Economics"
];

export const STANDARD_SUBJECTS_JSS1 = [
  "Mathematics",
  "English Language",
  "Basic Science",
  "Social Studies",
  "Civic Education",
  "Agricultural Science",
  "Business Studies",
  "Computer Studies"
];

// Recalculate positions, averages, totals, and class sizes for all results
export function calculateAllPositions(results: AcademicResult[]): AcademicResult[] {
  // Group results by [class, session, term]
  const groups: { [key: string]: AcademicResult[] } = {};
  
  results.forEach(res => {
    // Calculate total and average first
    let sumTotal = 0;
    res.scores.forEach(s => {
      s.totalScore = s.caScore + s.examScore;
      const metrics = getGradeAndRemark(s.totalScore);
      s.grade = metrics.grade;
      s.remark = metrics.remark;
      sumTotal += s.totalScore;
    });
    
    res.totalScore = sumTotal;
    res.averageScore = res.scores.length > 0 ? Number((sumTotal / res.scores.length).toFixed(1)) : 0;
    res.passStatus = res.averageScore >= 40 ? "PASS" : "FAIL";
    
    const key = `${res.class}-${res.session}-${res.term}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(res);
  });
  
  // Calculate rankings and class sizes for each group
  Object.keys(groups).forEach(key => {
    const group = groups[key];
    const classSize = group.length;
    
    // Sort descending by average score
    const sorted = [...group].sort((a, b) => b.averageScore - a.averageScore);
    
    sorted.forEach((res, index) => {
      // Find actual index in array and update
      const original = group.find(r => r.id === res.id);
      if (original) {
        original.classSize = classSize;
        // Assign rank. Handle ties gracefully by letting identical averages share position
        // Only compute if position is not manually overriden
        if (!original.isPositionManual) {
          if (index > 0 && res.averageScore === sorted[index - 1].averageScore) {
            original.classPosition = sorted[index - 1].classPosition;
          } else {
            original.classPosition = index + 1;
          }
        }
      }
    });
  });
  
  return results;
}
