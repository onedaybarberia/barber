import { readMigrationFiles } from "drizzle-orm/migrator";
import { openPostgres } from "../src/lib/db/connection";
import { loadLocalEnvironment } from "./load-env";

loadLocalEnvironment();

async function main() {
  const migrations = readMigrationFiles({ migrationsFolder: "drizzle/migrations" });
  const client = openPostgres({ migration: true });

  try {
    const applied = await client.begin(async (tx) => {
      await tx`set local lock_timeout = '5s'`;
      await tx`set local statement_timeout = '45s'`;
      await tx`select pg_advisory_xact_lock(106741061)`;
      // Keep the journal format used by Drizzle Kit for existing installations.
      const [journal] = await tx`select to_regclass('drizzle.__drizzle_migrations') is not null as present`;
      const existing = journal.present
        ? await tx<{ hash: string; created_at: string }[]>`select hash, created_at from drizzle.__drizzle_migrations order by created_at`
        : [];

      if (existing.length > migrations.length || existing.some((row, i) =>
        Number(row.created_at) !== migrations[i].folderMillis || row.hash !== migrations[i].hash)) {
        throw new Error("El historial de Drizzle difiere del repositorio. Revisa la rama antes de aplicar cambios.");
      }

      if (!existing.length) {
        const [legacy] = await tx`select to_regclass('public.users') is not null
          or to_regclass('public.appointments') is not null or to_regclass('public.services') is not null as present`;
        if (legacy.present) throw new Error("La base ya tiene tablas de la aplicación sin historial de migraciones. Revisa la línea base en una rama separada.");
      }

      const pending = migrations.slice(existing.length);
      if (!pending.length) return 0;
      if (!journal.present) {
        await tx`create schema if not exists drizzle`;
        await tx`create table drizzle.__drizzle_migrations (
          id serial primary key, hash text not null, created_at bigint
        )`;
      }
      for (const migration of pending) {
        for (const statement of migration.sql) if (statement.trim()) await tx.unsafe(statement);
        await tx`insert into drizzle.__drizzle_migrations (hash, created_at) values (${migration.hash}, ${migration.folderMillis})`;
      }
      return pending.length;
    });
    console.log(applied ? `Migraciones aplicadas: ${applied}.` : "El esquema ya está actualizado.");
  } finally {
    await client.end({ timeout: 5 });
  }
}

main().catch((error: unknown) => {
  if (error instanceof Error && /^(Configura|El historial|La base)/.test(error.message)) console.error(error.message);
  else console.error("La migración no se completó. Revisa la conexión, los permisos y el estado de la base.");
  process.exitCode = 1;
});
