// app/api/teacher/quiz-scores-distribution/route.js
import { db } from '@/config/db';
import { 
  coursesTable, 
  quizzesTable,
  studentProgressTable,
  usersTable
} from '@/config/schema';
import { eq, and, sql, isNotNull, inArray } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';

export async function GET(request) {
  try {
    const { userId } = getAuth(request);
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log("📊 Fetching quiz scores distribution for teacher:", userId);

    // Get teacher's email
    const teacher = await db
      .select({
        email: usersTable.email
      })
      .from(usersTable)
      .where(eq(usersTable.clerk_id, userId))
      .then(rows => rows[0]);

    if (!teacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    const teacherEmail = teacher.email;

    // Get teacher's courses
    const teacherCourses = await db
      .select({
        id: coursesTable.id
      })
      .from(coursesTable)
      .where(eq(coursesTable.assigned_teacher_id, teacherEmail));

    if (teacherCourses.length === 0) {
      return NextResponse.json([
        { name: "Grade A", value: 0 },
        { name: "Grade B", value: 0 },
        { name: "Grade C", value: 0 },
        { name: "Grade D", value: 0 },
        { name: "Grade F", value: 0 }
      ]);
    }

    const courseIds = teacherCourses.map(course => course.id);

    // Get all quiz scores from teacher's quizzes
    const quizScores = await db
      .select({
        score: studentProgressTable.score
      })
      .from(studentProgressTable)
      .innerJoin(quizzesTable, eq(studentProgressTable.quiz_id, quizzesTable.id))
      .where(
        and(
          inArray(studentProgressTable.course_id, courseIds),
          eq(studentProgressTable.completed, true),
          isNotNull(studentProgressTable.quiz_id),
          isNotNull(studentProgressTable.score)
        )
      );


    // Groups ranges: 0-20, 21-40, 41-60, 61-80, 81-100
    const distribution = [
      { range: "0-49%", count: 0, fill: "#ef4444" },  // Red (Fail)
      { range: "50-59%", count: 0, fill: "#f97316" }, // Orange (Poor)
      { range: "60-69%", count: 0, fill: "#eab308" }, // Yellow (Average)
      { range: "70-89%", count: 0, fill: "#3b82f6" }, // Blue (Good)
      { range: "90-100%", count: 0, fill: "#22c55e" } // Green (Excellent)
    ];

    quizScores.forEach(record => {
      const score = parseFloat(record.score) || 0;
      if (score < 50) distribution[0].count++;
      else if (score < 60) distribution[1].count++;
      else if (score < 70) distribution[2].count++;
      else if (score < 90) distribution[3].count++;
      else distribution[4].count++;
    });

    return NextResponse.json(distribution);

  } catch (error) {
    console.error('❌ Error fetching quiz scores distribution:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

