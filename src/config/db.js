import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

const DEFAULT_FALLBACK_DNS = ['1.1.1.1', '8.8.8.8'];
const LOOPBACK_HOSTS = new Set(['127.0.0.1', '::1', 'localhost']);

const configureSrvDns = () => {
  if (!env.mongoUri.startsWith('mongodb+srv://')) return;

  if (env.dnsServers && env.dnsServers.length > 0) {
    dns.setServers(env.dnsServers);
    return;
  }

  const currentServers = dns.getServers();
  const onlyLoopback =
    currentServers.length > 0 && currentServers.every((server) => LOOPBACK_HOSTS.has(server));

  if (onlyLoopback) {
    dns.setServers(DEFAULT_FALLBACK_DNS);
    console.log(`[MongoDB] Using public DNS for SRV lookup: ${DEFAULT_FALLBACK_DNS.join(', ')}`);
  }
};

export const connectDB = async () => {
  configureSrvDns();
  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (mongoose.connection.readyState !== 0) {
      console.warn('[MongoDB] Disconnected');
    }
  });

  const conn = await mongoose.connect(env.mongoUri, {
    autoIndex: !env.isProduction,
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
};
