import "dotenv/config";
import { db } from "../server/db";
import { products } from "../shared/schema";
import { generateSlug } from "../shared/slug-util";
import { eq } from "drizzle-orm";

async function migrateSlugs() {
    console.log("Starting slug migration...");
    try {
        const allProducts = await db.select().from(products);
        console.log(`Found ${allProducts.length} products to migrate.`);

        for (const product of allProducts) {
            if (!product.slug || product.slug === "") {
                const slug = generateSlug(product.name);
                await db.update(products).set({ slug }).where(eq(products.id, product.id));
                console.log(`Updated product ID ${product.id} (${product.name}) with slug: ${slug}`);
            } else {
                console.log(`Product ID ${product.id} already has a slug: ${product.slug}. Skipping.`);
            }
        }

        console.log("Slug migration completed successfully.");
        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error);
        process.exit(1);
    }
}

migrateSlugs();
