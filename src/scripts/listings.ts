import { PrismaClient, FeatureType, ListingType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // ----- Seed Property Categories -----
  const categories = ["Residential", "Rural", "New Built"];
  await prisma.propertyCategory.createMany({
    data: categories.map((name) => ({ name })),
    skipDuplicates: true,
  });
  console.log("✅ Seeded property categories.");

  // ----- Seed Property Types -----
  const types = ["Apartment", "House", "Townhouse", "Studio", "Unit"];
  await prisma.propertyType.createMany({
    data: types.map((name) => ({ name })),
    skipDuplicates: true,
  });
  console.log("✅ Seeded property types.");

  // ----- Fetch IDs for foreign keys -----
  const categoryIds = (await prisma.propertyCategory.findMany()).map(
    (c) => c.id
  );
  const typeIds = (await prisma.propertyType.findMany()).map((t) => t.id);

  // ----- Seed Listings -----
  const listingsData = Array.from({ length: 15 }).map(() => ({
    images: ["https://via.placeholder.com/300"],
    videos: ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
    address: "123 Sample Street",
    locationName: "Auckland",
    latitude: -36.8485 + Math.random() * 0.05,
    longitude: 174.7633 + Math.random() * 0.05,
    details: "A beautiful property in the heart of the city.",
    bedroomCount: Math.floor(Math.random() * 4) + 1,
    bathroomCount: Math.floor(Math.random() * 2) + 1,
    garageCount: Math.floor(Math.random() * 2),
    floorArea: `${Math.floor(Math.random() * 100) + 50} sqm`,
    landArea: `${Math.floor(Math.random() * 300) + 100} sqm`,
    type: Object.values(ListingType)[Math.floor(Math.random() * 3)],
    propertyCategoryId:
      categoryIds[Math.floor(Math.random() * categoryIds.length)],
    propertyTypeId: typeIds[Math.floor(Math.random() * typeIds.length)],
  }));

  await prisma.listing.createMany({
    data: listingsData,
  });
  console.log("✅ Seeded listings.");

  // ----- Seed Features -----
  const featureSeedData = [
    { name: "Swimming Pool", type: FeatureType.OUTDOOR },
    { name: "Garden", type: FeatureType.OUTDOOR },
    { name: "Balcony", type: FeatureType.OUTDOOR },
    { name: "Fireplace", type: FeatureType.INDOOR },
    { name: "Walk-in Wardrobe", type: FeatureType.INDOOR },
    { name: "Gym Room", type: FeatureType.ADDITIONAL },
    { name: "Home Theatre", type: FeatureType.ADDITIONAL },
    { name: "Solar Panels", type: FeatureType.CLIMATE_CONTROL_ENERGY },
    { name: "Double Glazing", type: FeatureType.CLIMATE_CONTROL_ENERGY },
  ];

  await prisma.feature.createMany({
    data: featureSeedData,
    skipDuplicates: true,
  });
  console.log("✅ Seeded features.");

  // ----- Assign Features to Listings -----
  const allListings = await prisma.listing.findMany();
  const allFeatures = await prisma.feature.findMany();

  for (const listing of allListings) {
    const selectedFeatures = allFeatures
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.floor(Math.random() * 3) + 2);

    for (const feature of selectedFeatures) {
      await prisma.listingFeature.create({
        data: {
          listingId: listing.id,
          featureId: feature.id,
        },
      });
    }
  }

  console.log("✅ Assigned features to listings.");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
