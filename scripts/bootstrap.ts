import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { siteConfig } from "../src/config/site";
import { closeDb, db, barberProfiles, businessSettings, users, workingHours } from "../src/lib/db";
import { authSecret } from "../src/lib/server-env";
import { loadLocalEnvironment } from "./load-env";

loadLocalEnvironment();

async function bootstrap() {
  authSecret();
  const email = z.email().max(255).parse(process.env.ADMIN_EMAIL?.trim().toLowerCase());
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(106741060)`);
    let [admin] = await tx.select().from(users).where(sql`lower(${users.email}) = ${email}`).limit(1);
    if (admin && admin.role !== "admin") throw new Error("El correo ya pertenece a otro usuario. Usa un correo administrativo distinto.");
    if (!admin) {
      const password = process.env.ADMIN_PASSWORD;
      if (!password || password.length < 12 || bcrypt.truncates(password)) throw new Error("Configura ADMIN_PASSWORD con 12 caracteres o más y hasta 72 bytes.");
      [admin] = await tx.insert(users).values({
        email, fullName: "Administración", role: "admin", passwordHash: await bcrypt.hash(password, 12),
      }).returning();
    }
    await tx.insert(businessSettings).values({
      businessName: siteConfig.name, addressLine1: siteConfig.contact.address.line1,
      addressCity: siteConfig.contact.address.city, addressState: siteConfig.contact.address.state,
      phone: siteConfig.contact.phone, email: siteConfig.contact.email, noShowFeeEnabled: false,
    }).onConflictDoNothing({ target: businessSettings.singleton });
    const [existing] = await tx.select({ id: barberProfiles.id }).from(barberProfiles).limit(1);
    if (!existing) {
      const id = randomUUID();
      await tx.insert(barberProfiles).values({ id, userId: admin.id });
      await tx.insert(workingHours).values(Array.from({ length: 6 }, (_, index) => ({
        barberId: id, dayOfWeek: index + 1, startTime: "11:00", endTime: "20:00",
      })));
    }
  });
  console.log("Administrador y agenda inicial disponibles. Los registros existentes conservan su contraseña y horario.");
}

bootstrap().catch((error: unknown) => {
  if (error instanceof z.ZodError) console.error("Configura ADMIN_EMAIL con un correo válido.");
  else if (error instanceof Error && /^(Configura|El correo)/.test(error.message)) console.error(error.message);
  else console.error("No pudimos inicializar la agenda. Verifica la conexión y las migraciones.");
  process.exitCode = 1;
}).finally(closeDb);
