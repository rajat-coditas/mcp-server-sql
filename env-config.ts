import * as dotenv from 'dotenv';
dotenv.config();

export const Environments = {
  APP_PORT: process.env.APP_PORT,
  APP_ENVIRONMENT: process.env.APP_ENVIRONMENT,
  DATABASE_HOST: process.env.DATABASE_HOST,
  DATABASE_PORT: parseInt(process.env.DATABASE_PORT),
  DATABASE_USERNAME: process.env.DATABASE_USERNAME,
  DATABASE_PASSWORD: process.env.DATABASE_PASSWORD,
  DATABASE_NAME: process.env.DATABASE_NAME,
  DATABASE_SSL: process.env.DATABASE_SSL,
  GEMINI_PROJECT_ID: process.env.GEMINI_PROJECT_ID,
  GEMINI_LOCATION: process.env.GEMINI_LOCATION,
  GEMINI_TEXT_MODEL: process.env.GEMINI_TEXT_MODEL,
  GEMINI_VISION_MODEL: process.env.GEMINI_VISION_MODEL,
};
