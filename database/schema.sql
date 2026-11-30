-- =====================================================================
-- AEB uOttawa — Schéma de la base de données (MySQL 8)
-- 6 tables : users, members, events, photos, applications, settings
-- Chaque clé étrangère (FK) pointe vers une clé primaire (PK).
-- =====================================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS aebuo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE aebuo;

-- On supprime dans l'ordre inverse des dépendances
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS photos;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------
-- users : comptes du bureau exécutif (connexion à l'espace admin)
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- members : membres du bureau affichés sur le site
-- user_id → users (1 utilisateur → N fiches membre possibles)
-- student_number en VARCHAR pour garder les zéros au début ;
-- il n'est jamais renvoyé par l'API publique.
-- ---------------------------------------------------------------------
CREATE TABLE members (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NULL,
  name           VARCHAR(150) NOT NULL,
  role_fr        VARCHAR(150) NOT NULL,
  role_en        VARCHAR(150) NOT NULL,
  student_number VARCHAR(20)  NULL,
  photo          VARCHAR(255) NULL,
  display_order  INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_members_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- events : événements à venir et passés
-- created_by → users
-- ---------------------------------------------------------------------
CREATE TABLE events (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  title_fr       VARCHAR(200) NOT NULL,
  title_en       VARCHAR(200) NOT NULL,
  description_fr TEXT NULL,
  description_en TEXT NULL,
  location       VARCHAR(200) NULL,
  event_date     DATE NOT NULL,
  event_time     TIME NULL,
  category       ENUM('culturel','academique','social','sportif') NOT NULL DEFAULT 'social',
  created_by     INT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_user
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL,
  INDEX idx_events_date (event_date)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- photos : galerie
-- event_id → events, uploaded_by → users
-- ---------------------------------------------------------------------
CREATE TABLE photos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  file        VARCHAR(255) NOT NULL,
  album       ENUM('evenements','culture','bureau') NOT NULL DEFAULT 'evenements',
  caption     VARCHAR(255) NULL,
  event_id    INT NULL,
  uploaded_by INT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_photos_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_photos_user
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- applications : demandes d'adhésion envoyées par le formulaire
-- reviewed_by → users
-- ---------------------------------------------------------------------
CREATE TABLE applications (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  first_name     VARCHAR(100) NOT NULL,
  last_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(255) NOT NULL,
  student_number VARCHAR(20)  NULL,
  program        VARCHAR(150) NULL,
  message        TEXT NULL,
  status         ENUM('en_attente','acceptee','refusee') NOT NULL DEFAULT 'en_attente',
  reviewed_by    INT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_applications_user
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- settings : réglages clé / valeur (textes du site, liens, contact)
-- ---------------------------------------------------------------------
CREATE TABLE settings (
  setting_key   VARCHAR(100) PRIMARY KEY,
  setting_value VARCHAR(2000) NOT NULL
) ENGINE=InnoDB;
