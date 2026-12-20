import React from 'react';
import { prisma } from '@/lib/prisma';
import ProductClient from './ProductClient';
import ProductUnavailableNotice from '@/components/ui/ProductUnavailableNotice';
import { Product } from '@/types';
import {
  buildProductGalleryImages,
  getPrimaryAndBackImages,
  ProductGalleryImage,
} from '@/utils/productImages';

export const dynamic = 'force-dynamic';

export type ProductImage = ProductGalleryImage;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let productData: any = null;
  let dbError = false;

  try {
    productData = await prisma.product.findUnique({
      where: { id },
      include: {
        productImages: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
    });
  } catch (err) {
    console.error('PDP product lookup temporarily unavailable:', err);
    dbError = true;
  }

  if (dbError || !productData) {
    return (
      <div className="max-w-screen-md w-full mx-auto px-gutter-xl py-section-lg">
        <ProductUnavailableNotice
          showHomeLink
          title="No Products Found"
          message={
            dbError
              ? 'We are currently unable to load this product. Our technical team is working on it — please check back shortly.'
              : 'This item could not be found or is currently unavailable. Please explore the rest of our collection.'
          }
        />
      </div>
    );
  }

  const productImages: ProductImage[] = buildProductGalleryImages(
    productData.imag_url,
    productData.productImages,
    productData.name
  );

  const { primaryImage, backImage } = getPrimaryAndBackImages(
    productData.imag_url,
    productData.productImages,
    productData.name
  );

  const product: Product = {
    id: productData.id,
    name: productData.name,
    price: parseFloat(productData.price as any) || 0,
    category: productData.category,
    imageUrl: primaryImage,
    backImageUrl: backImage ?? undefined,
    images: productImages.map((img) => img.image_url),
    rating: parseFloat(productData.rating as any) || 5,
    reviewCount: productData.reviewCount || 0,
    description: productData.description ?? undefined,
    stock: productData.stock,
  };

  let finalRelated: any[] = [];
  try {
    const relatedData = await prisma.product.findMany({
      where: {
        category: product.category,
        NOT: { id },
      },
      include: {
        productImages: {
          orderBy: { sortOrder: 'asc' },
        },
      },
      take: 4,
    });

    finalRelated = relatedData || [];

    if (finalRelated.length < 4) {
      const existingIds = new Set(finalRelated.map((p) => p.id));
      existingIds.add(id);

      const fallbackData = await prisma.product.findMany({
        where: {
          NOT: {
            id: {
              in: Array.from(existingIds),
            },
          },
        },
        include: {
          productImages: {
            orderBy: { sortOrder: 'asc' },
          },
        },
        take: 4 - finalRelated.length,
      });

      finalRelated = [...finalRelated, ...fallbackData];
    }
  } catch (err) {
    console.error('Related products temporarily unavailable:', err);
    finalRelated = [];
  }

  const relatedProducts: Product[] = finalRelated.map((p: any) => {
    const relImages = getPrimaryAndBackImages(p.imag_url, p.productImages, p.name);
    return {
      id: p.id,
      name: p.name,
      price: parseFloat(p.price) || 0,
      category: p.category,
      imageUrl: relImages.primaryImage,
      backImageUrl: relImages.backImage ?? undefined,
      images: relImages.gallery.map((g) => g.image_url),
      rating: parseFloat(p.rating) || 5,
      reviewCount: p.reviewCount || 0,
      stock: p.stock,
    };
  });

  return (
    <ProductClient
      product={product}
      relatedProducts={relatedProducts}
      productImages={productImages}
    />
  );
}
