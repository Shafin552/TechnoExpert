-- Add an optional hero image to services so each service page can show artwork.
-- When HERO_IMAGE_URL is empty the public service page keeps its decorative placeholder.
DECLARE
  v_count NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'TE_SERVICES' AND COLUMN_NAME = 'HERO_IMAGE_URL';
  IF v_count = 0 THEN
    EXECUTE IMMEDIATE 'ALTER TABLE TE_SERVICES ADD (HERO_IMAGE_URL VARCHAR2(1000))';
  END IF;
END;
/
