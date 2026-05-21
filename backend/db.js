/*
  Dialect is chosen from DATABASE_URL so the same config works locally (SQLite)
  and on Render (Postgres via DATABASE_URL).
*/
import { Sequelize } from 'sequelize';

const databaseUrl = process.env.DATABASE_URL || '';
let sequelize;
let dbKind = 'sqlite';

if (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://')) {
  sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false }
    }
  });
  dbKind = 'postgres';
} else {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.SQLITE_PATH || './data.sqlite',
    logging: false
  });
  dbKind = 'sqlite';
}

export { sequelize, dbKind };
