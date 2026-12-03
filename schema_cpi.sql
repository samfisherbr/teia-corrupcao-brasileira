-- Banco cpi_db (D1): Índice de Percepção da Corrupção (Transparência Internacional).
-- Dados sob CC BY 4.0: creditar, linkar e indicar alterações. Separado de corruption_graph_db.
-- Só a série comparável (2012 em diante, escala 0-100).

CREATE TABLE IF NOT EXISTS releases (
  year INTEGER PRIMARY KEY CHECK (year >= 2012),
  published_date TEXT CHECK (published_date IS NULL OR published_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  title TEXT NOT NULL,
  source_url TEXT NOT NULL CHECK (source_url LIKE 'http%'),
  license TEXT NOT NULL DEFAULT 'CC BY 4.0'
);

CREATE TABLE IF NOT EXISTS regions (
  code TEXT PRIMARY KEY,
  name_pt TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_es TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS countries (
  iso3 TEXT PRIMARY KEY CHECK (length(iso3) = 3),
  region_code TEXT NOT NULL REFERENCES regions(code),
  name_pt TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_es TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS country_scores (
  iso3 TEXT NOT NULL REFERENCES countries(iso3),
  year INTEGER NOT NULL REFERENCES releases(year),
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  rank INTEGER CHECK (rank IS NULL OR rank >= 1),
  sources INTEGER,
  standard_error REAL,
  PRIMARY KEY (iso3, year)
);

-- region_code 'TOTAL' = média global.
CREATE TABLE IF NOT EXISTS region_averages (
  region_code TEXT NOT NULL REFERENCES regions(code),
  year INTEGER NOT NULL REFERENCES releases(year),
  average_score INTEGER NOT NULL CHECK (average_score BETWEEN 0 AND 100),
  country_count INTEGER NOT NULL CHECK (country_count > 0),
  PRIMARY KEY (region_code, year)
);

CREATE INDEX IF NOT EXISTS idx_country_scores_year ON country_scores(year, rank);
