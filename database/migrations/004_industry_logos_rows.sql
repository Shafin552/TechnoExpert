-- Apply once to an existing TECHNOEXPERT database to support industry logos and 4-row display.
ALTER TABLE TE_INDUSTRIES ADD (
  LOGO_URL VARCHAR2(1000),
  DISPLAY_ROW NUMBER(1) DEFAULT 1 NOT NULL CHECK (DISPLAY_ROW IN (1,2,3,4))
);
