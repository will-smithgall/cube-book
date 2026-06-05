-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "pb" INTEGER,
    "pb_solve_id" INTEGER,
    "ao5_pb" INTEGER,
    "ao5_pb_session_id" INTEGER,
    "ao12_pb" INTEGER,
    "ao12_pb_session_id" INTEGER,
    "date_created" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pb_solve_id_fkey" FOREIGN KEY ("pb_solve_id") REFERENCES "Solve" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "User_ao5_pb_session_id_fkey" FOREIGN KEY ("ao5_pb_session_id") REFERENCES "Session" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "User_ao12_pb_session_id_fkey" FOREIGN KEY ("ao12_pb_session_id") REFERENCES "Session" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_User" ("ao12_pb", "ao5_pb", "date_created", "id", "password_hash", "pb", "username") SELECT "ao12_pb", "ao5_pb", "date_created", "id", "password_hash", "pb", "username" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_pb_solve_id_key" ON "User"("pb_solve_id");
CREATE UNIQUE INDEX "User_ao5_pb_session_id_key" ON "User"("ao5_pb_session_id");
CREATE UNIQUE INDEX "User_ao12_pb_session_id_key" ON "User"("ao12_pb_session_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
