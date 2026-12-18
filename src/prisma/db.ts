import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongo from '@prisma/orm-mongo/runtime';
import type { Contract } from './contract.d';

const __dirname = dirname(fileURLToPath(import.meta.url));
const contractJson = JSON.parse(readFileSync(resolve(__dirname, 'contract.json'), 'utf-8'));

export const db = mongo<Contract>({
  contract: contractJson,
  url: process.env['DATABASE_URL']!,
});
