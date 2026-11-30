
import { Injectable, OnModuleDestroy, OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import * as oracledb from 'oracledb';

@Injectable()
export class Database implements OnModuleInit, OnModuleDestroy {
  private pool?: any;

  async onModuleInit() {
    const { ORACLE_USER, ORACLE_PASSWORD, ORACLE_CONNECT_STRING } = process.env;

    if (!ORACLE_USER || !ORACLE_PASSWORD || !ORACLE_CONNECT_STRING) return;

    // CMS records contain CLOB fields (article bodies, descriptions, settings).
    // Fetch them as strings so Nest can serialize Oracle query results as JSON.
    (oracledb as any).default.fetchAsString = [oracledb.CLOB];

    this.pool = await oracledb.createPool({
      user: ORACLE_USER,
      password: ORACLE_PASSWORD,
      connectString: ORACLE_CONNECT_STRING,
      poolMin: Number(process.env.ORACLE_POOL_MIN || 1),
      poolMax: Number(process.env.ORACLE_POOL_MAX || 8),
      poolIncrement: 1,
      stmtCacheSize: 40,
    });
  }

  async onModuleDestroy() {
    await this.pool?.close(10);
  }

  async query<T = Record<string, unknown>>(
    sql: string,
    binds: any = {},
    options: any = {},
  ): Promise<{ rows?: T[]; outBinds?: any; rowsAffected?: number }> {
    if (!this.pool) {
      throw new ServiceUnavailableException(
        'Oracle database is not configured. Set the API environment variables.',
      );
    }

    const conn = await this.pool.getConnection();

    try {
      const result = await conn.execute(sql, binds, {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
        ...options,
      });

      return result as {
        rows?: T[];
        outBinds?: any;
        rowsAffected?: number;
      };
    } finally {
      await conn.close();
    }
  }

  async transaction<T>(work: (conn: any) => Promise<T>) {
    if (!this.pool) {
      throw new ServiceUnavailableException('Oracle database is not configured.');
    }

    const conn = await this.pool.getConnection();

    try {
      const result = await work(conn);
      await conn.commit();
      return result;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      await conn.close();
    }
  }

  isConfigured() {
    return Boolean(this.pool);
  }
}
