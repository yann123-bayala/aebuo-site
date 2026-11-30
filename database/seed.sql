-- =====================================================================
-- AEB uOttawa — Données d'exemple
-- À exécuter après schema.sql. Le compte admin se crée avec :
--   npm run create-admin
-- =====================================================================

SET NAMES utf8mb4;
USE aebuo;

INSERT INTO settings (setting_key, setting_value) VALUES
('about_fr', 'L''Association des étudiants burkinabè de l''Université d''Ottawa rassemble les étudiantes et étudiants originaires du Burkina Faso et toutes les personnes qui s''intéressent à sa culture. Nous accueillons les nouveaux arrivants, organisons des activités culturelles et académiques, et créons un réseau d''entraide sur le campus.'),
('about_en', 'The Burkinabè Students'' Association of the University of Ottawa brings together students from Burkina Faso and anyone interested in its culture. We welcome newcomers, organize cultural and academic activities, and build a support network on campus.'),
('mission_fr', 'Accueillir, rassembler et faire rayonner la culture burkinabè à uOttawa.'),
('mission_en', 'Welcome, unite and share Burkinabè culture at uOttawa.'),
('contact_email', 'aebuo@example.com'),
('instagram_url', 'https://www.instagram.com/'),
('facebook_url', 'https://www.facebook.com/');

-- Les numéros étudiants ne sont pas publiés ici : ils s'ajoutent depuis l'espace admin (onglet Bureau).
INSERT INTO members (name, role_fr, role_en, student_number, photo, display_order) VALUES
('Yann Bayala',                'Président',                                'President',                     NULL, NULL, 1),
('Adjaratou Nysrine Konaté',   'Responsable de la communication',          'Communications Lead',           NULL, NULL, 2),
('Tounsida Bere',              'Responsable de la trésorerie',             'Treasurer',                     NULL, NULL, 3),
('Nadia Zorom',                'Responsable des affaires internationales', 'International Affairs Lead',    NULL, NULL, 4),
('Arold Clovis Taondeyande',   'Responsable des affaires internes',        'Internal Affairs Lead',         NULL, NULL, 5),
('Pane Faris Archad Soulama',  'Responsable des affaires externes',        'External Affairs Lead',         NULL, NULL, 6),
('Gamal S.O. Haidara',         'Responsable des affaires externes',        'External Affairs Lead',         NULL, NULL, 7),
('Amir Coulibaly',             'Responsable des événements',               'Events Coordinator',            NULL, NULL, 8);

INSERT INTO events (title_fr, title_en, description_fr, description_en, location, event_date, event_time, category) VALUES
('Soirée d''accueil des nouveaux', 'Welcome night for newcomers',
 'Rencontre conviviale pour accueillir les nouveaux étudiants burkinabè : présentations, conseils pratiques et collation.',
 'A friendly gathering to welcome new Burkinabè students: introductions, practical tips and snacks.',
 'Centre universitaire (UCU), salle 205', '2026-09-12', '18:00:00', 'social'),
('Atelier CV et stages coop', 'Resume and co-op workshop',
 'Atelier pratique pour préparer son CV canadien et réussir ses demandes de stage.',
 'Hands-on workshop to prepare a Canadian resume and land a co-op placement.',
 'Pavillon Desmarais, salle 12102', '2026-10-17', '17:30:00', 'academique'),
('Nuit culturelle burkinabè', 'Burkinabè cultural night',
 'Musique, danse, défilé de Faso Dan Fani et cuisine traditionnelle. Ouvert à tous !',
 'Music, dance, a Faso Dan Fani fashion show and traditional food. Open to everyone!',
 'Agora du CRX', '2026-12-05', '19:00:00', 'culturel'),
('Tournoi de soccer interassociations', 'Inter-association soccer tournament',
 'Formez votre équipe et venez défendre les couleurs de l''AEB !',
 'Build your team and come represent the AEB!',
 'Complexe sportif Minto', '2027-02-14', '13:00:00', 'sportif');
