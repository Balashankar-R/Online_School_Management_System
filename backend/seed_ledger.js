async function seed() {
  const events = [
    { event_type: 'Enrollment', student_id: 1, event_data: { note: 'Student enrolled in Grade 10', date: '2023-09-01' } },
    { event_type: 'Grade', student_id: 1, event_data: { assignment: 'Math Midterm', grade: 'B', marks: 85 } },
    { event_type: 'AttendanceSummary', student_id: 1, event_data: { period: 'Q1', present: 45, absent: 2 } },
    { event_type: 'Grade', student_id: 1, event_data: { assignment: 'Physics Project', grade: 'A', marks: 92 } },
    { event_type: 'Promotion', student_id: 1, event_data: { note: 'Promoted to Grade 11', year: '2024' } },
    { event_type: 'Enrollment', student_id: 2, event_data: { note: 'Student enrolled in Grade 9', date: '2023-09-01' } },
    { event_type: 'Grade', student_id: 2, event_data: { assignment: 'History Essay', grade: 'A', marks: 95 } },
    { event_type: 'AttendanceSummary', student_id: 2, event_data: { period: 'Q1', present: 47, absent: 0 } },
  ];

  console.log('Seeding ledger...');
  for (const ev of events) {
    try {
      const res = await fetch('http://127.0.0.1:6000/ledger/record-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ev)
      });
      console.log("Inserted for student ", ev.student_id, ev.event_type, res.status);
    } catch (e) {
      console.error(e.message);
    }
  }
}

seed();
