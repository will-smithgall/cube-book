-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Solve" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "session_id" INTEGER NOT NULL,
    "solve_time" INTEGER NOT NULL,
    "scramble" TEXT NOT NULL,
    "penalty" TEXT NOT NULL DEFAULT 'NONE',
    "solve_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Solve_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "Session" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Solve" ("id", "penalty", "scramble", "session_id", "solve_date", "solve_time") SELECT "id", "penalty", "scramble", "session_id", coalesce("solve_date", CURRENT_TIMESTAMP) AS "solve_date", "solve_time" FROM "Solve";
DROP TABLE "Solve";
ALTER TABLE "new_Solve" RENAME TO "Solve";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
