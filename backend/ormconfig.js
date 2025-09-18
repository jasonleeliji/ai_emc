// ai_emc/backend/ormconfig.js
const { DataSource } = require('typeorm');
const { config } = require('dotenv');

config(); // Load .env file

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  // 移除SSL配置以解决连接问题
  entities: ['src/apps/api/modules/**/*.entity{.ts,.js}'],
  migrations: ['src/migrations/*{.ts,.js}'],
});

module.exports = dataSource;