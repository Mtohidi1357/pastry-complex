import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import bcrypt from "bcrypt";

async function main() {
    const settings = parse(readFileSync(".env.tidb", "utf8"));

    if (
        settings.DATABASE_NAME !== "pastry_complex_testing" ||
        !settings.DATABASE_HOST?.endsWith(".tidbcloud.com") ||
        settings.DATABASE_SSL !== "true" ||
        !settings.DATABASE_CA_PATH
    ) {
        throw new Error("Expected the isolated TiDB testing configuration.");
    }

    const username = settings.TEST_SEED_ADMIN_USERNAME?.trim();
    const password = settings.TEST_SEED_ADMIN_PASSWORD;

    if (!username || !/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
        throw new Error("Set a valid testing administrator username.");
    }

    if (
        !password ||
        password.length < 20 ||
        password.length > 60 ||
        !/^[\x20-\x7E]+$/.test(password) ||
        password.includes("REPLACE_WITH")
    ) {
        throw new Error("Set a unique testing password of 20–60 ASCII characters.");
    }

    // Load these values before importing the application database client.
    for (const key of [
        "DATABASE_HOST",
        "DATABASE_PORT",
        "DATABASE_USER",
        "DATABASE_PASSWORD",
        "DATABASE_NAME",
        "DATABASE_SSL",
        "DATABASE_CA_PATH",
        "DATABASE_CA_CERT",
        "DATABASE_URL",
    ]) {
        delete process.env[key];
        if (settings[key] !== undefined) {
            process.env[key] = settings[key];
        }
    }

    const { prisma } = await import("../src/lib/prisma");

    try {
        const rows = await prisma.$queryRaw<Array<{ name: string }>>`
      SELECT DATABASE() AS name
    `;

        if (rows[0]?.name !== "pastry_complex_testing") {
            throw new Error("Connected database is not the testing database.");
        }

        // Never reset passwords or modify existing users when rerun.
        if ((await prisma.user.count()) !== 0) {
            throw new Error(
                "Testing database already contains users. No seed changes were made."
            );
        }
        if (process.env.TEST_SEED_CHECK_ONLY === "true") {
            console.log("Configuration, database connection and empty-user check passed.");
            return;
        }
        const { seedRoles } = await import("./seed/roles");
        const { seedBranches } = await import("./seed/branches");
        const { seedProductCategories } = await import("./seed/productCategories");
        const { seedProducts } = await import("./seed/products");

        const passwordHash = await bcrypt.hash(password, 12);

        await seedRoles(prisma);

        // Migration baselining recorded the SP migration without running its INSERT.
        await prisma.role.upsert({
            where: { code: "SP" },
            update: {},
            create: {
                code: "SP",
                name: "Sales person",
                displayName: "Sales person",
                description: "Handles branch sales operations",
            },
        });

        await seedBranches(prisma);
        await seedProductCategories(prisma);
        await seedProducts(prisma);

        const role = await prisma.role.findUniqueOrThrow({
            where: { code: "ADMIN" },
        });
        const branch = await prisma.branch.findUniqueOrThrow({
            where: { code: "BR01" },
        });

        await prisma.user.create({
            data: {
                username,
                passwordHash,
                firstName: "Testing",
                lastName: "Administrator",
                roleId: role.id,
                branchId: branch.id,
                isActive: true,
                mustChangePassword: true,
            },
        });

        console.log(
            "Testing seed complete: reference data and one administrator created."
        );
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error: unknown) => {
    const safeMessages = [
        "Expected the isolated TiDB testing configuration.",
        "Set a valid testing administrator username.",
        "Set a unique testing password of 20–60 ASCII characters.",
        "Connected database is not the testing database.",
        "Testing database already contains users. No seed changes were made.",
    ]

    if (error instanceof Error) {
        console.error(
            safeMessages.includes(error.message)
                ? error.message
                : `Testing check failed: ${error.name}`
        );

        if ("code" in error) {
            console.error("Error code:", String(error.code));
        }
    }

    process.exitCode = 1;
});