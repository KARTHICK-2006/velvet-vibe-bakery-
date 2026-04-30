import "dotenv/config";
import { db } from "../../server/db";
import { products } from "../../shared/schema";
import { generateSlug } from "../../shared/slug-util";

async function seed() {
    console.log("🎂 Seeding premium cake products...");

    const cakes = [
        // ... existing cakes array ...

        {
            bakeryId: 1,
            name: "Chocolate Truffle",
            description: "Decadent dark chocolate ganache.",
            category: "Best Seller",
            price: "549",
            imageUrl: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=800&q=80",
            flavor: "Chocolate",
            occasion: "General",
            isEggless: false,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Rich Choco Truffle",
            description: "Decadent dark chocolate ganache with silky smooth finish.",
            category: "Best Seller",
            price: "549",
            imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
            flavor: "Chocolate",
            occasion: "Birthday",
            isEggless: false,
            weight: "1kg",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Rasmalai Pista Cake",
            description: "Fusion sponge with saffron milk & pistachios.",
            category: "Exotic",
            price: "675",
            imageUrl: "https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=800&q=80",
            flavor: "Rasmalai",
            occasion: "Celebration",
            isEggless: true,
            weight: "1kg",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Red Velvet Heart",
            description: "Crimson layers with classic cream cheese frosting.",
            category: "Romance",
            price: "799",
            imageUrl: "https://images.unsplash.com/photo-1586788680434-30d324631ff6?auto=format&fit=crop&w=800&q=80",
            flavor: "Red Velvet",
            occasion: "Anniversary",
            isEggless: false,
            weight: "1kg",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Blueberry Cheesecake",
            description: "Gourmet baked cheesecake with berry compote.",
            category: "Gourmet",
            price: "779",
            imageUrl: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80",
            flavor: "Blueberry",
            occasion: "General",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Butterscotch Crunch",
            description: "Caramel sponge with praline nuggets.",
            category: "Classic",
            price: "529",
            imageUrl: "https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&w=800&q=80",
            flavor: "Butterscotch",
            occasion: "General",
            isEggless: false,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Pineapple Paradise",
            description: "Fresh whipped cream with juicy pineapple chunks.",
            category: "Tropical",
            price: "549",
            imageUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
            flavor: "Pineapple",
            occasion: "General",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Belgian Choco Mousse",
            description: "Airy mousse with premium Belgian cocoa.",
            category: "Premium",
            price: "649",
            imageUrl: "https://images.unsplash.com/photo-1511911063855-2bf39afa5b2e?auto=format&fit=crop&w=800&q=80",
            flavor: "Belgian Chocolate",
            occasion: "General",
            isEggless: false,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Classic Black Forest",
            description: "Cherry filling with fresh whipped cream.",
            category: "Traditional",
            price: "549",
            imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
            flavor: "Chocolate Cherry",
            occasion: "Birthday",
            isEggless: false,
            weight: "1kg",
            isOutOfStock: false,
        },
        {
            bakeryId: 1,
            name: "Nutella Hazelnut",
            description: "Roasted hazelnuts with thick Nutella layers.",
            category: "Indulgent",
            price: "749",
            imageUrl: "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=800&q=80",
            flavor: "Nutella",
            occasion: "General",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
    ];

    try {
        const cakesWithSlugs = cakes.map(cake => ({
            ...cake,
            slug: generateSlug(cake.name),
        }));
        await db.insert(products).values(cakesWithSlugs);
        console.log(`✅ Successfully seeded ${cakes.length} premium cake products!`);
    } catch (error) {
        console.error("❌ Error seeding products:", error);
        process.exit(1);
    } finally {
        process.exit(0);
    }
}

seed();
