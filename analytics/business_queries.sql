
-- 1. Total students
SELECT COUNT(*) AS total_students FROM students;

-- 2. Students by status
SELECT status, COUNT(*) AS student_count
FROM students
GROUP BY status;

-- 3. Leads by status
SELECT status, COUNT(*) AS lead_count
FROM leads
GROUP BY status;

-- 4. Lead conversion rate
SELECT
    COUNT(*) AS total_leads,
    COUNT(*) FILTER (WHERE status = 'Converted') AS converted_leads,
    ROUND(
        COUNT(*) FILTER (WHERE status = 'Converted') * 100.0 /
        NULLIF(COUNT(*), 0), 2
    ) AS conversion_rate
FROM leads;

-- 5. Course-wise enrollments
SELECT c.title, COUNT(e.id) AS enrollments
FROM courses c
LEFT JOIN enrollments e ON c.id = e.course_id
GROUP BY c.id, c.title
ORDER BY enrollments DESC;

-- 6. Average learning progress
SELECT ROUND(AVG(progress), 2) AS average_progress
FROM enrollments;

-- 7. Completed vs ongoing enrollments
SELECT status, COUNT(*) AS total
FROM enrollments
GROUP BY status;

-- 8. Top performing courses
SELECT
    c.title,
    ROUND(AVG(e.progress), 2) AS average_progress
FROM courses c
JOIN enrollments e ON c.id = e.course_id
GROUP BY c.id, c.title
ORDER BY average_progress DESC;

-- 9. Students enrolled in multiple courses
SELECT
    s.name,
    COUNT(e.id) AS total_enrollments
FROM students s
JOIN enrollments e ON s.id = e.student_id
GROUP BY s.id, s.name
HAVING COUNT(e.id) > 1
ORDER BY total_enrollments DESC;

-- 10. Incomplete enrollments
SELECT
    s.name AS student_name,
    c.title AS course_name,
    e.progress
FROM enrollments e
JOIN students s ON e.student_id = s.id
JOIN courses c ON e.course_id = c.id
WHERE e.status <> 'Completed'
ORDER BY e.progress ASC;
