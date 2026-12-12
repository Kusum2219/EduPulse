
import os
from pathlib import Path

import pandas as pd
import psycopg2
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
REPORT_DIR = BASE_DIR / "reports"
REPORT_DIR.mkdir(exist_ok=True)

connection = psycopg2.connect(
    host=os.getenv("DB_HOST", "localhost"),
    port=os.getenv("DB_PORT", "5432"),
    dbname=os.getenv("DB_NAME", "edupulse"),
    user=os.getenv("DB_USER", "postgres"),
    password=os.getenv("DB_PASSWORD"),
)

try:
    queries = {
        "student_status": """
            SELECT status, COUNT(*) AS total_students
            FROM students
            GROUP BY status
            ORDER BY total_students DESC
        """,
        "lead_sources": """
            SELECT source, COUNT(*) AS total_leads
            FROM leads
            GROUP BY source
            ORDER BY total_leads DESC
        """,
        "course_enrollments": """
            SELECT c.title AS course_name,
                   COUNT(e.id) AS total_enrollments,
                   ROUND(AVG(e.progress), 2) AS average_progress
            FROM courses c
            LEFT JOIN enrollments e ON e.course_id = c.id
            GROUP BY c.id, c.title
            ORDER BY total_enrollments DESC
        """,
        "learning_performance": """
            SELECT
                COUNT(*) AS total_enrollments,
                COUNT(*) FILTER (WHERE status = 'Completed') AS completed,
                ROUND(AVG(progress), 2) AS average_progress
            FROM enrollments
        """
    }

    for report_name, query in queries.items():
        df = pd.read_sql_query(query, connection)
        output_file = REPORT_DIR / f"{report_name}.csv"
        df.to_csv(output_file, index=False)
        print(f"\n{report_name.replace('_', ' ').title()}")
        print(df.to_string(index=False))
        print(f"Saved: {output_file}")

    print("\nAnalytics reports generated successfully!")

except Exception as error:
    print("Analytics error:", error)
    raise

finally:
    connection.close()
