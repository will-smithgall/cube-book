-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "pb" INTEGER,
    "ao5_pb" INTEGER,
    "ao12_pb" INTEGER,
    "date_created" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Session" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "total_solves" INTEGER NOT NULL DEFAULT 0,
    "session_start" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "session_end" DATETIME,
    "session_average" INTEGER,
    "best_ao5" INTEGER,
    "best_ao12" INTEGER,
    "date_created" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Solve" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "session_id" INTEGER NOT NULL,
    "solve_time" INTEGER NOT NULL,
    "scramble" TEXT NOT NULL,
    "penalty" TEXT NOT NULL DEFAULT 'NONE',
    "solve_date" DATETIME,
    CONSTRAINT "Solve_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "Session" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
