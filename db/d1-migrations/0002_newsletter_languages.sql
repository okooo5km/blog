ALTER TABLE subscribers ADD COLUMN locale TEXT NOT NULL DEFAULT 'zh' CHECK(locale IN ('zh', 'en'));
ALTER TABLE subscribers ADD COLUMN pending_locale TEXT CHECK(pending_locale IN ('zh', 'en'));
ALTER TABLE newsletters ADD COLUMN subject_en TEXT;
ALTER TABLE newsletters ADD COLUMN body_en TEXT;
