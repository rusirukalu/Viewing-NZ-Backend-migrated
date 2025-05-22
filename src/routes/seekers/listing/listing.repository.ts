import {
  PrismaClient,
  Prisma,
  PriceType,
  Feature,
  FeatureType,
  Listing,
  ViewingRequest,
  RequestStatus,
  ListingType,
} from "@prisma/client";

const prisma = new PrismaClient();

interface filterParams {
  type?: "SELL" | "RENT" | "FLATMATE";
  createdAt?: { from?: Date; to?: Date };
  openTime?: { from?: Date; to?: Date };
  propertyTypeId?: number;
  propertyCategoryId?: number;
  price?: { min?: number; max?: number };
  bedrooms?: { min?: number; max?: number };
  bathrooms?: { min?: number; max?: number };
  features?: {
    outdoor?: string[];
    indoor?: string[];
    additional?: string[];
    climateControl?: string[];
  };
  keyword?: string;
  page: number;
  pageSize: number;
}

export const getFilteredListings = async (filters: filterParams) => {
  try {
    const {
      type,
      createdAt,
      openTime,
      propertyTypeId,
      propertyCategoryId,
      price,
      bedrooms,
      bathrooms,
      features,
      keyword,
      page,
      pageSize,
    } = filters;

    const where: Prisma.ListingWhereInput = {};

    if (type) where.type = type;

    if (createdAt?.from || createdAt?.to) {
      where.createdAt = {};
      if (createdAt.from) where.createdAt.gte = createdAt.from;
      if (createdAt.to) where.createdAt.lte = createdAt.to;
    }

    if (openTime?.from || openTime?.to) {
      where.openTimes = {
        some: {
          startDateTime: { lte: openTime.to ?? undefined },
          endDateTime: { gte: openTime.from ?? undefined },
        },
      };
    }

    if (propertyTypeId) where.propertyTypeId = propertyTypeId;
    if (propertyCategoryId) where.propertyCategoryId = propertyCategoryId;

    if (price?.min || price?.max) {
      where.currentPrice = {};
      if (price.min) where.currentPrice.price = { gte: price.min.toString() };
      if (price.max) where.currentPrice.price = { lte: price.max.toString() };
    }

    if (bedrooms?.min || bedrooms?.max) {
      where.bedroomCount = {};
      if (bedrooms.min) where.bedroomCount.gte = bedrooms.min;
      if (bedrooms.max) where.bedroomCount.lte = bedrooms.max;
    }

    if (bathrooms?.min || bathrooms?.max) {
      where.bathroomCount = {};
      if (bathrooms.min) where.bathroomCount.gte = bathrooms.min;
      if (bathrooms.max) where.bathroomCount.lte = bathrooms.max;
    }

    if (features) {
      const featureConditions: Prisma.ListingWhereInput[] = [];

      if (features.outdoor?.length) {
        featureConditions.push({
          ListingFeature: {
            some: {
              feature: {
                name: { in: features.outdoor, mode: "insensitive" },
                type: "OUTDOOR",
              },
            },
          },
        });
      }

      if (features.indoor?.length) {
        featureConditions.push({
          ListingFeature: {
            some: {
              feature: {
                name: { in: features.indoor, mode: "insensitive" },
                type: "INDOOR",
              },
            },
          },
        });
      }

      if (features.additional?.length) {
        featureConditions.push({
          ListingFeature: {
            some: {
              feature: {
                name: { in: features.additional, mode: "insensitive" },
                type: "ADDITIONAL",
              },
            },
          },
        });
      }

      if (features.climateControl?.length) {
        featureConditions.push({
          ListingFeature: {
            some: {
              feature: {
                name: { in: features.climateControl, mode: "insensitive" },
                type: "CLIMATE_CONTROL_ENERGY",
              },
            },
          },
        });
      }

      if (featureConditions.length > 0) {
        where.AND = featureConditions;
      }
    }

    if (keyword) {
      where.OR = [
        { details: { contains: keyword, mode: "insensitive" } },
        { address: { contains: keyword, mode: "insensitive" } },
        { locationName: { contains: keyword, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const totalCount = await prisma.listing.count({ where });

    const listings = await prisma.listing.findMany({
      where,
      skip,
      take,
      include: {
        propertyType: true,
        propertyCategory: true,
        currentPrice: true,
        ListingFeature: {
          include: {
            feature: true,
          },
        },
        openTimes: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      listings,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
    };
  } catch (err) {
    console.error("Error in getFilteredListings repository: ", err);
    throw err;
  }
};

export const getFeatures = async (): Promise<Feature[]> => {
  try {
    const features = await prisma.feature.findMany({
      orderBy: {
        type: "asc",
      },
    });
    return features;
  } catch (err) {
    console.error("Error in getFeatures repository, ", err);
    throw err;
  }
};

export const getListingById = async (id: number): Promise<Listing | null> => {
  try {
    const listing = await prisma.listing.findUnique({
      where: {
        id,
      },
      include: {
        propertyType: true,
        propertyCategory: true,
        prices: true,
        ListingFeature: {
          include: {
            feature: true,
          },
        },
        openTimes: true,
        Lister: true,
        agentListings: true,
      },
    });
    return listing;
  } catch (err) {
    console.error("Error in getListingById repository, ", err);
    throw err;
  }
};

export const getListingsByUserId = async (
  listerId: number,
  type: ListingType
): Promise<Listing[]> => {
  try {
    const listings = await prisma.listing.findMany({
      where: {
        listerId,
        type,
      },
      include: {
        propertyType: true,
        propertyCategory: true,
        currentPrice: true,
        agentListings: true,
        ListingFeature: {
          include: {
            feature: true,
          },
        },
        openTimes: true,
      },
    });
    return listings;
  } catch (err) {
    console.error("Error in getListingsByUserId repository, ", err);
    throw new Error("unexpected-error-occurred");
  }
};

export const getSavedListingsByUserId = async (
  userId: number
): Promise<Listing[]> => {
  try {
    const savedListings = await prisma.savedListing.findMany({
      where: {
        userId,
      },
      include: {
        listing: {
          include: {
            propertyType: true,
            propertyCategory: true,
            currentPrice: true,
            ListingFeature: {
              include: {
                feature: true,
              },
            },
            openTimes: true,
            Lister: true,
            agentListings: true,
          },
        },
      },
    });

    return savedListings.map((savedListing) => savedListing.listing);
  } catch (err) {
    console.error("Error in getSavedListingsByUserId repository, ", err);
    throw err;
  }
};

export const getNearbyListings = async (
  listingId: number,
  page: number = 1,
  perPage: number = 3
) => {
  try {
    const targetListing = await prisma.listing.findUnique({
      where: { id: listingId },
      select: { latitude: true, longitude: true },
    });

    if (
      !targetListing ||
      targetListing.latitude === null ||
      targetListing.longitude === null
    ) {
      throw new Error("Target listing has no valid coordinates.");
    }

    const lat = targetListing.latitude;
    const lng = targetListing.longitude;
    const offset = (page - 1) * perPage;

    const rawNearbyListings = await prisma.$queryRaw<{ id: number }[]>(
      Prisma.sql`
        SELECT id
        FROM "Listing"
        WHERE id != ${listingId}
          AND latitude IS NOT NULL
          AND longitude IS NOT NULL
        ORDER BY (
          6371 * 2 * atan2(
            sqrt(
              POWER(sin(radians(latitude - ${lat}) / 2), 2) +
              cos(radians(${lat})) *
              cos(radians(latitude)) *
              POWER(sin(radians(longitude - ${lng}) / 2), 2)
            ),
            sqrt(
              1 - (
                POWER(sin(radians(latitude - ${lat}) / 2), 2) +
                cos(radians(${lat})) *
                cos(radians(latitude)) *
                POWER(sin(radians(longitude - ${lng}) / 2), 2)
              )
            )
          )
        ) ASC
        LIMIT ${perPage}
        OFFSET ${offset};
      `
    );

    const nearbyIds = rawNearbyListings.map((l) => l.id);
    if (!nearbyIds.length) return [];

    const listings = await prisma.listing.findMany({
      where: { id: { in: nearbyIds } },
      include: {
        propertyType: true,
        propertyCategory: true,
        currentPrice: true,
        ListingFeature: {
          include: { feature: true },
        },
        openTimes: true,
      },
    });

    const orderedListings = nearbyIds.map((id) =>
      listings.find((listing) => listing.id === id)
    );

    return orderedListings.filter(Boolean);
  } catch (err) {
    console.error("Error in getNearbyListings:", err);
    throw err;
  }
};

export const saveListing = async (userId: number, listingId: number) => {
  try {
    const [user, listing] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.listing.findUnique({ where: { id: listingId } }),
    ]);

    if (!user) throw new Error(`User with id ${userId} does not exist`);
    if (!listing)
      throw new Error(`Listing with id ${listingId} does not exist`);

    const existing = await prisma.savedListing.findUnique({
      where: { userId_listingId: { userId, listingId } },
    });

    if (existing) {
      await prisma.savedListing.delete({
        where: { userId_listingId: { userId, listingId } },
      });
      return { message: "Listing unsaved" };
    } else {
      const created = await prisma.savedListing.create({
        data: { userId, listingId },
      });
      return created;
    }
  } catch (err) {
    console.error("Error in saveListing repository, ", err);
    throw err;
  }
};

export const dislikeListing = async (userId: number, listingId: number) => {
  try {
    const [user, listing] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.listing.findUnique({ where: { id: listingId } }),
    ]);

    if (!user) throw new Error(`User with id ${userId} does not exist`);
    if (!listing)
      throw new Error(`Listing with id ${listingId} does not exist`);

    const existing = await prisma.dislikedListing.findUnique({
      where: { userId_listingId: { userId, listingId } },
    });

    if (existing) {
      await prisma.dislikedListing.delete({
        where: { userId_listingId: { userId, listingId } },
      });
      return { message: "Listing undisliked" };
    } else {
      const created = await prisma.dislikedListing.create({
        data: { userId, listingId },
      });
      return created;
    }
  } catch (err) {
    console.error("Error in dislikeListing repository, ", err);
    throw err;
  }
};

export const reportListing = async (
  userId: number,
  listingId: number,
  reason: string
) => {
  try {
    const [user, listing] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.listing.findUnique({ where: { id: listingId } }),
    ]);

    if (!user) throw new Error(`User with id ${userId} does not exist`);
    if (!listing)
      throw new Error(`Listing with id ${listingId} does not exist`);

    const existing = await prisma.report.findUnique({
      where: { userId_listingId: { userId, listingId } },
    });

    if (existing) {
      return { message: "Listing already reported by the user." };
    } else {
      const created = await prisma.report.create({
        data: { userId, listingId, reason },
      });
      return created;
    }
  } catch (err) {
    console.error("Error in reportListing repository, ", err);
    throw err;
  }
};

interface viewingRequestData {
  name: string;
  email: string;
  phone: string;
  dateTime: string;
  message: string;
  userId: number;
  listingId: number;
  listerId: number;
}

export const createViewingRequest = async (
  data: viewingRequestData
): Promise<ViewingRequest> => {
  try {
    const {
      name,
      email,
      phone,
      dateTime,
      message,
      userId,
      listingId,
      listerId,
    } = data;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const newViewingRequest = await prisma.viewingRequest.create({
      data: {
        name,
        email,
        phoneNumber: phone,
        dateTime: new Date(dateTime),
        message,
        user: { connect: { id: userId } },
        listing: { connect: { id: listingId } },
        lister: { connect: { id: listerId } },
      },
    });

    return newViewingRequest;
  } catch (err) {
    console.error("Error in createViewingRequest repository:", err);
    throw new Error("unexpected-error-occurred");
  }
};

interface createListingData {
  images: string[];
  videos: string[];
  price: number;
  address: string;
  locationName: string;
  latitude: number;
  longitude: number;
  details: string;
  bedroomCount: number;
  bathroomCount: number;
  garageCount: number;
  floorArea: string;
  landArea: string;
  listerId: number;
  type: "SELL" | "RENT" | "FLATMATE";
  propertyCategoryId: number;
  propertyTypeId: number;
  listingFeatures: { name: string; type: FeatureType }[];
  openTimes: { startDateTime: Date; endDateTime: Date }[];
}

export const createListing = async (
  data: createListingData
): Promise<Listing> => {
  try {
    const {
      images,
      videos,
      price,
      address,
      locationName,
      latitude,
      longitude,
      details,
      bedroomCount,
      bathroomCount,
      garageCount,
      floorArea,
      landArea,
      listerId,
      type,
      propertyCategoryId,
      propertyTypeId,
      listingFeatures,
      openTimes,
    } = data;

    const featuresToConnect = await prisma.feature.findMany({
      where: {
        name: { in: listingFeatures.map((feature) => feature.name) },
      },
    });

    const newListing = await prisma.listing.create({
      data: {
        images,
        videos,
        address,
        locationName,
        latitude,
        longitude,
        details,
        bedroomCount,
        bathroomCount,
        garageCount,
        floorArea,
        landArea,
        type,
        propertyCategory: { connect: { id: propertyCategoryId } },
        propertyType: { connect: { id: propertyTypeId } },
        Lister: { connect: { id: listerId } },
        ListingFeature: {
          create: featuresToConnect.map((feature) => ({
            feature: { connect: { id: feature.id } },
          })),
        },
        openTimes: {
          create: openTimes.map((time) => ({
            startDateTime: time.startDateTime,
            endDateTime: time.endDateTime,
          })),
        },
      },
    });

    const createdPrice = await prisma.price.create({
      data: {
        price: price.toString(),
        type: PriceType.TYPE1,
        listingId: newListing.id,
      },
    });

    await prisma.listing.update({
      where: { id: newListing.id },
      data: {
        currentPrice: { connect: { id: createdPrice.id } },
      },
      include: {
        propertyType: true,
        propertyCategory: true,
        currentPrice: true,
        ListingFeature: { include: { feature: true } },
        openTimes: true,
      },
    });

    const listingWithRelations = await prisma.listing.findUniqueOrThrow({
      where: { id: newListing.id },
      include: {
        propertyType: true,
        propertyCategory: true,
        currentPrice: true,
        ListingFeature: { include: { feature: true } },
        openTimes: true,
      },
    });

    return listingWithRelations;
  } catch (err) {
    console.error("Error in createListing repository: ", err);
    throw new Error("unexpected-error-occurred");
  }
};

export const getViewingRequests = async (
  userId: number,
  status: RequestStatus,
  type: ListingType
): Promise<ViewingRequest[]> => {
  try {
    const viewingRequests = await prisma.viewingRequest.findMany({
      where: {
        userId,
        status,
        listing: type ? { type } : undefined,
      },
      include: {
        listing: true,
        lister: true,
        user: true,
      },
    });
    return viewingRequests;
  } catch (err) {
    console.error("Error in getViewingRequests Repository, ", err);
    throw new Error("unexpected-error-occurred");
  }
};
