USE school_sis;

-- Check if ledger has entries. If not, insert some for Student 1 and 2.
-- We use unique hashes just to populate the visual ledger so it's not empty!

INSERT IGNORE INTO AcademicLedger (event_type, student_id, event_data, previous_hash, current_hash)
VALUES
('Enrollment', 1, '{"note":"Enrolled Grade 10"}', 'GENESIS', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'),
('AttendanceSummary', 1, '{"period":"Q1"}', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b'),
('Grade', 1, '{"marks": 85}', '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b', '11d4ccdbb42c4bbfbaea3d6f1c422c5e5db5d24b6e82c5054eaed8f7823ab67e'),

('Enrollment', 2, '{"note":"Enrolled"}', 'GENESIS', '96969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'),
('AttendanceSummary', 2, '{"period":"Q1"}', '96969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', '22d4ccdbb42c4bbfbaea3d6f1c422c5e5db5d24b6e82c5054eaed8f7823ab67e');
