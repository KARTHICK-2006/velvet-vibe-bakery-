import { useEffect } from 'react';
import { Product } from '@shared/schema';

interface SeoProps {
    title?: string;
    description?: string;
}

export function useSeo({ title, description }: SeoProps) {
    useEffect(() => {
        if (title) {
            document.title = title;
        }

        if (description) {
            let metaDescription = document.querySelector('meta[name="description"]');
            if (!metaDescription) {
                metaDescription = document.createElement('meta');
                metaDescription.setAttribute('name', 'description');
                document.head.appendChild(metaDescription);
            }
            metaDescription.setAttribute('content', description);
        }
    }, [title, description]);
}

export function generateProductSeo(product: Product, city: string = 'Mumbai') {
    const seoTitle = `${product.name} - Freshly Baked in ${city} | VelvetVibe`;
    const seoDescription = `Order our premium ${product.name} online at ₹${product.price}. Same-day delivery, 100% fresh, and custom designs available at the VelvetVibe Dream Station.`;

    return { seoTitle, seoDescription };
}
