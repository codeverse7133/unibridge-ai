INSERT INTO roles (id, name) VALUES
  ('00000000-0000-0000-0000-000000000001', 'STUDENT'),
  ('00000000-0000-0000-0000-000000000002', 'UNIVERSITY'),
  ('00000000-0000-0000-0000-000000000003', 'EMPLOYER'),
  ('00000000-0000-0000-0000-000000000004', 'ADMIN')
ON CONFLICT (name) DO NOTHING;

INSERT INTO universities (id, name, slug, domain, country, verified) VALUES
  ('10000000-0000-0000-0000-000000000001', 'RMIT University Vietnam', 'rmit-vietnam', 'rmit.edu.vn', 'VN', TRUE),
  ('10000000-0000-0000-0000-000000000002', 'FPT University', 'fpt-university', 'fpt.edu.vn', 'VN', TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO users (id, email, password_hash, display_name, role_id) VALUES
  ('20000000-0000-0000-0000-000000000001', 'linh.nguyen@example.com', 'unibridge-demo-salt:ffcf13aeedc0ed3e3e7f7672775e4ad535efdb0a72f8a995ebc4658e73397eae493e5a9848754021cafc8e7fb32efee0320b7a31da450251a21188df6524893d', 'Linh Nguyễn', '00000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000002', 'career.center@rmit.edu.vn', 'unibridge-demo-salt:ffcf13aeedc0ed3e3e7f7672775e4ad535efdb0a72f8a995ebc4658e73397eae493e5a9848754021cafc8e7fb32efee0320b7a31da450251a21188df6524893d', 'RMIT Career Center', '00000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000003', 'hiring@vng.example.com', 'unibridge-demo-salt:ffcf13aeedc0ed3e3e7f7672775e4ad535efdb0a72f8a995ebc4658e73397eae493e5a9848754021cafc8e7fb32efee0320b7a31da450251a21188df6524893d', 'VNG Corporation', '00000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000004', 'ops@unibridge.example.com', 'unibridge-demo-salt:ffcf13aeedc0ed3e3e7f7672775e4ad535efdb0a72f8a995ebc4658e73397eae493e5a9848754021cafc8e7fb32efee0320b7a31da450251a21188df6524893d', 'Platform Operations', '00000000-0000-0000-0000-000000000004')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, display_name = EXCLUDED.display_name, role_id = EXCLUDED.role_id;

INSERT INTO university_users (university_id, user_id, title) VALUES
  ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'Career Center')
ON CONFLICT DO NOTHING;

INSERT INTO students (id, user_id, university_id, program, faculty, graduation_year, experience_months, preferred_locations, work_models, employment_types, profile_completion, verified_at) VALUES
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Digital Design', 'School of Communication & Design', 2025, 4, '["Ho Chi Minh City", "Da Nang"]', '["HYBRID", "REMOTE"]', '["INTERNSHIP", "FRESHER"]', 78, NOW())
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO skills (id, name, category) VALUES
  ('40000000-0000-0000-0000-000000000001', 'React', 'Frontend Development'),
  ('40000000-0000-0000-0000-000000000002', 'TypeScript', 'Frontend Development'),
  ('40000000-0000-0000-0000-000000000003', 'Figma', 'Product Design'),
  ('40000000-0000-0000-0000-000000000004', 'Product Design', 'Design'),
  ('40000000-0000-0000-0000-000000000005', 'User Research', 'Design'),
  ('40000000-0000-0000-0000-000000000006', 'SQL', 'Data'),
  ('40000000-0000-0000-0000-000000000007', 'Python', 'Data')
ON CONFLICT (name) DO NOTHING;

INSERT INTO skill_aliases (alias, skill_id) VALUES
  ('JS', '40000000-0000-0000-0000-000000000002'),
  ('ECMAScript', '40000000-0000-0000-0000-000000000002'),
  ('Postgres', '40000000-0000-0000-0000-000000000006')
ON CONFLICT (alias) DO NOTHING;

INSERT INTO student_skills (student_id, skill_id, proficiency, evidence, source) VALUES
  ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 3, '["portfolio project"]', 'PROJECT'),
  ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', 3, '["coursework", "portfolio project"]', 'PROJECT'),
  ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000003', 5, '["portfolio project", "coursework"]', 'PROJECT'),
  ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000004', 4, '["portfolio project"]', 'PROJECT'),
  ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000005', 3, '["coursework"]', 'COURSE')
ON CONFLICT (student_id, skill_id) DO NOTHING;

INSERT INTO companies (id, name, slug, industry, domain, verified) VALUES
  ('50000000-0000-0000-0000-000000000001', 'VNG Corporation', 'vng-corporation', 'Technology', 'vng.com.vn', TRUE),
  ('50000000-0000-0000-0000-000000000002', 'Nexon Labs', 'nexon-labs', 'Technology', 'nexon.example.com', TRUE),
  ('50000000-0000-0000-0000-000000000003', 'MoMo', 'momo', 'Fintech', 'momo.vn', TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO company_users (company_id, user_id, title) VALUES
  ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', 'Recruiting')
ON CONFLICT DO NOTHING;

INSERT INTO university_company_partnerships (university_id, company_id, status) VALUES
  ('10000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'ACTIVE'),
  ('10000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000002', 'ACTIVE')
ON CONFLICT (university_id, company_id) DO NOTHING;

INSERT INTO jobs (id, company_id, title, description, job_type, work_model, salary_min, salary_max, currency, deadline, status, graduation_years) VALUES
  ('60000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'Frontend Engineer Intern', 'Build accessible product experiences with a supportive early-career team.', 'INTERNSHIP', 'HYBRID', 400, 650, 'USD', CURRENT_DATE + 45, 'PUBLISHED', '[2025, 2026]'),
  ('60000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', 'Product Designer, Early Career', 'Shape simple, useful experiences from research through launch.', 'FRESHER', 'REMOTE', 900, 1300, 'USD', CURRENT_DATE + 30, 'PUBLISHED', '[2025, 2026]'),
  ('60000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000003', 'Junior Data Analyst', 'Turn product questions into clear insights for a fast-moving fintech team.', 'GRADUATE', 'ONSITE', 1100, 1600, 'USD', CURRENT_DATE + 60, 'PUBLISHED', '[2024, 2025]')
ON CONFLICT (id) DO NOTHING;

INSERT INTO job_locations (job_id, location) VALUES
  ('60000000-0000-0000-0000-000000000001', 'Ho Chi Minh City'),
  ('60000000-0000-0000-0000-000000000002', 'Da Nang'),
  ('60000000-0000-0000-0000-000000000003', 'Ho Chi Minh City')
ON CONFLICT (job_id, location) DO NOTHING;

INSERT INTO job_skills (job_id, skill_id, requirement_type) VALUES
  ('60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'REQUIRED'),
  ('60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', 'REQUIRED'),
  ('60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000003', 'PREFERRED'),
  ('60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000003', 'REQUIRED'),
  ('60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000004', 'REQUIRED'),
  ('60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000005', 'PREFERRED'),
  ('60000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000006', 'REQUIRED'),
  ('60000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000007', 'REQUIRED')
ON CONFLICT (job_id, skill_id) DO NOTHING;

INSERT INTO applications (id, student_id, job_id, status) VALUES
  ('70000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', 'INTERVIEW'),
  ('70000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000002', 'ASSESSMENT')
ON CONFLICT (student_id, job_id) DO NOTHING;

INSERT INTO saved_jobs (student_id, job_id) VALUES
  ('30000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000003')
ON CONFLICT DO NOTHING;

INSERT INTO moderation_cases (id, subject_type, subject_id, subject_title, reason, risk) VALUES
  ('80000000-0000-0000-0000-000000000001', 'JOB', '60000000-0000-0000-0000-000000000001', 'Frontend Engineer Intern', 'Routine quality review', 'LOW'),
  ('80000000-0000-0000-0000-000000000002', 'COMPANY', '50000000-0000-0000-0000-000000000002', 'Nexon Labs', 'Business verification', 'MEDIUM')
ON CONFLICT (id) DO NOTHING;

INSERT INTO career_events (id, university_id, title, event_type, starts_at, location, description, created_by) VALUES
  ('90000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Tech Career Fair 2024', 'CAREER_FAIR', '2024-06-18T09:00:00Z', 'Hall A', 'Meet verified employers hiring early-career talent.', '20000000-0000-0000-0000-000000000002'),
  ('90000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Portfolio Review Workshop', 'WORKSHOP', '2024-06-22T14:00:00Z', 'Online', 'Practical portfolio feedback with university career advisors.', '20000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;
