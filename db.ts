import pg from "pg";

export const pool = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL })
  : new pg.Pool({
      host: process.env.DB_HOST ?? "localhost",
      port: 5432,
      user: "postgres",
      password: process.env.DB_PASSWORD,
      database: "job_tracker",
    });

