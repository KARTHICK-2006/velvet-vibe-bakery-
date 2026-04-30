import "dotenv/config";
import { db } from "../server/db";
import { products, bakeries } from "../shared/schema";

async function seed() {
    console.log("Seeding products...");

    // Find an existing bakery
    const existingBakeries = await db.select().from(bakeries).limit(1);
    if (existingBakeries.length === 0) {
        console.error("No bakeries found in the database. Please create a bakery first.");
        process.exit(1);
    }

    const bakeryId = existingBakeries[0].id;
    console.log(`Using bakeryId: ${bakeryId}`);

    const cakes = [
        {
            bakeryId,
            name: "Rich Choco Truffle",
            description: "Decadent dark chocolate ganache with silky smooth finish.",
            category: "Best Seller",
            price: "549",
            imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
            flavor: "Chocolate",
            occasion: "General",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Rasmalai Pista Cake",
            description: "Fusion cake with saffron-infused sponge and pistachio bits.",
            category: "Exotic",
            price: "675",
            imageUrl: "https://images.unsplash.com/photo-1551879400-111be2c6ff3a",
            flavor: "Rasmalai",
            occasion: "Celebration",
            isEggless: true,
            weight: "1kg",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Red Velvet Heart",
            description: "Crimson layers with classic cream cheese frosting.",
            category: "Romance",
            price: "799",
            imageUrl: "https://images.unsplash.com/photo-1616031037011-087000171abe",
            flavor: "Red Velvet",
            occasion: "Anniversary",
            isEggless: false,
            weight: "1kg",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Blueberry Cheesecake",
            description: "Creamy New York style cheesecake with tangy blueberry swirl.",
            category: "Gourmet",
            price: "779",
            imageUrl: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad",
            flavor: "Blueberry",
            occasion: "General",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Butterscotch Crunch",
            description: "Caramel-soaked sponge with butterscotch nuggets.",
            category: "Classic",
            price: "529",
            imageUrl: "https://images.unsplash.com/photo-1550617931-e17a7b70dce2",
            flavor: "Butterscotch",
            occasion: "General",
            isEggless: false,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Pineapple Paradise",
            description: "Fresh whipped cream with juicy pineapple chunks.",
            category: "Tropical",
            price: "549",
            imageUrl: "https://images.unsplash.com/photo-1621303837174-89787a7d4729",
            flavor: "Pineapple",
            occasion: "General",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Belgian Choco Mousse",
            description: "Light and airy mousse made with imported Belgian cocoa.",
            category: "Premium",
            price: "699",
            imageUrl: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3",
            flavor: "Belgian Chocolate",
            occasion: "General",
            isEggless: false,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Black Forest Gateau",
            description: "Chocolate sponge layered with cherries and fresh cream.",
            category: "Traditional",
            price: "599",
            imageUrl: "https://images.unsplash.com/photo-1606312619070-d48b4c652a52",
            flavor: "Chocolate Cherry",
            occasion: "Birthday",
            isEggless: false,
            weight: "1kg",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Nutella Hazelnut",
            description: "Loaded with Nutella spread and roasted hazelnut crunch.",
            category: "Indulgent",
            price: "749",
            imageUrl: "https://images.unsplash.com/photo-1582211594533-268f4f1edeb9",
            flavor: "Nutella",
            occasion: "General",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
        {
            bakeryId,
            name: "Mango Alphonso (Seasonal)",
            description: "Real Alphonso mango pulp with vanilla sponge.",
            category: "Seasonal",
            price: "649",
            imageUrl: "https://images.unsplash.com/photo-1626125345510-4603468eedfb",
            flavor: "Mango",
            occasion: "Summer",
            isEggless: true,
            weight: "500g",
            isOutOfStock: false,
        },
    ];

    try {
        await db.insert(products).values(cakes);
        console.log("Successfully seeded 10 products!");
    } catch (error) {
        console.error("Error seeding products:", error);
    } finally {
        process.exit(0);
    }
}

seed();
