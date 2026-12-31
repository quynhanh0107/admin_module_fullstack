-- Default roles
INSERT INTO roles (name) VALUES ('ADMIN'), ('TEACHER'), ('STUDENT') ON CONFLICT DO NOTHING;

-- Actions
INSERT INTO actions (code, module) VALUES
('CREATE_CLASS', 'COURSE_MANAGEMENT'),
('ASSIGN_TEACHERS', 'COURSE_MANAGEMENT'),
('INPUT_GRADES', 'ACADEMIC'),
('UPDATE_COURSE_STATUS', 'ACADEMIC'),
('VIEW_COURSE_MEMBERS', 'ACADEMIC'),
('VIEW_OWN_TRANSCRIPT', 'STUDENT_PORTAL'),
('REGISTER_DEGREE', 'STUDENT_PORTAL')
ON CONFLICT DO NOTHING;

-- Administrator permissions
INSERT INTO role_actions (role_id, action_id)
SELECT r.id, a.id FROM roles r, actions a
WHERE r.name = 'ADMIN' AND a.code IN ('CREATE_CLASS', 'ASSIGN_TEACHERS')
ON CONFLICT DO NOTHING;

-- Teacher permissions
INSERT INTO role_actions (role_id, action_id)
SELECT r.id, a.id FROM roles r, actions a
WHERE r.name = 'TEACHER' AND a.code IN ('INPUT_GRADES', 'UPDATE_COURSE_STATUS')
ON CONFLICT DO NOTHING;

-- Student portal permissions for a new installation
INSERT INTO role_actions (role_id, action_id)
SELECT r.id, a.id FROM roles r, actions a
WHERE r.name = 'STUDENT' AND a.code IN ('VIEW_OWN_TRANSCRIPT', 'REGISTER_DEGREE')
ON CONFLICT DO NOTHING;
